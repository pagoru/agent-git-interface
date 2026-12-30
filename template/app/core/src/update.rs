//! What the window knows about updates. The launcher (app/release/launcher.sh) does the updating, so
//! there is one way of doing it. See docs/ui/updates.md.

use crate::spawn;
use serde::Serialize;
use std::fs;
use std::path::PathBuf;
use std::process::{Command, Stdio};

const SLUG: &str = "{{SLUG}}";
/// Names the channel for the launcher: the setting may not be saved yet.
const CHANNEL: &str = "{{ENV}}_CHANNEL";
const NO_UPDATER: &str = if cfg!(windows) {
    "Updating from here works on macOS and Linux. Get the installer from the releases page."
} else {
    "This copy was built here. Build it again to update it."
};

pub struct Updates {
    /// Where install.sh puts the version and the repository's name.
    share: PathBuf,
    launcher: PathBuf,
    log: PathBuf,
    gh: PathBuf,
    /// The version that was installed when the window opened.
    at_start: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct Change {
    pub commit: String,
    pub subject: String,
    /// ISO 8601.
    pub when: String,
    /// Not in the installed version.
    pub new: bool,
}

#[derive(Debug, Serialize)]
pub struct Latest {
    pub name: String,
    pub available: bool,
    /// GitHub has a build of it. Otherwise updating builds it on this computer.
    pub built: bool,
    pub changes: Vec<Change>,
}

impl Updates {
    pub fn find() -> Self {
        Self::at(std::env::var_os("HOME").unwrap_or_default().into(), "gh".into())
    }

    fn at(home: PathBuf, gh: PathBuf) -> Self {
        let mut updates = Self {
            share: home.join(".local/share").join(SLUG),
            launcher: home.join(".local/bin").join(SLUG),
            log: home.join(".cache").join(SLUG).join("build.log"),
            gh,
            at_start: None,
        };
        updates.at_start = updates.version();
        updates
    }

    fn file(&self, name: &str) -> Option<String> {
        fs::read_to_string(self.share.join(name)).ok().map(|t| t.trim().to_string()).filter(|t| !t.is_empty())
    }

    /// A tag, a commit or "local". None when the app was not installed.
    fn version(&self) -> Option<String> {
        self.file("version")
    }

    pub fn installed(&self) -> String {
        self.version().map_or_else(|| "local build".into(), |v| short(&v))
    }

    pub fn ready(&self) -> bool {
        self.version() != self.at_start
    }

    fn gh(&self, args: &[&str]) -> Result<String, String> {
        let out = spawn::command(&self.gh)
            .args(args)
            .env("GH_PROMPT_DISABLED", "1")
            .output()
            .map_err(|_| "Updates need the GitHub command, gh. Install it, then run: gh auth login".to_string())?;
        if out.status.success() {
            return Ok(String::from_utf8_lossy(&out.stdout).trim_end().into());
        }
        let said = String::from_utf8_lossy(&out.stderr);
        Err(if said.contains("release not found") {
            "There is no release yet.".into()
        } else {
            format!("gh: {}", said.trim())
        })
    }

    pub fn check(&self, channel: &str) -> Result<Latest, String> {
        let have = self.version().filter(|v| v != "local").ok_or(NO_UPDATER)?;
        let repository = self.file("repository").ok_or(NO_UPDATER)?;
        let release = |tag: &[&str], field: &str| {
            let filter = format!(".{field}");
            let rest = ["-R", &repository, "--json", field, "-q", &filter];
            self.gh(&[&["release", "view"], tag, &rest].concat())
        };
        let canary = channel == "canary";
        let (latest, built) = if canary {
            // No canary release yet, or one being replaced, is the same as no build.
            let built = release(&["canary"], "targetCommitish").unwrap_or_default();
            let latest = self.tip(&repository, &built)?;
            let same = latest == built;
            (latest, same)
        } else {
            (release(&[], "tagName")?, true)
        };
        // A version that is gone from GitHub only loses the "new" marks.
        let commit = self.gh(&["api", &format!("repos/{repository}/commits/{have}"), "-q", ".sha"]).unwrap_or_default();
        let list = self.gh(&[
            "api",
            &format!("repos/{repository}/commits?sha={latest}&per_page=10"),
            "-q",
            r#".[] | [.sha, .commit.committer.date, (.commit.message | split("\n")[0])] | @tsv"#,
        ])?;
        let mut new = have != latest && !commit.is_empty();
        let changes = list
            .lines()
            .filter_map(|line| {
                let mut field = line.splitn(3, '\t');
                let (sha, when, subject) = (field.next()?, field.next()?, field.next()?);
                new &= sha != commit;
                Some(Change { commit: sha.into(), subject: subject.into(), when: when.into(), new })
            })
            .collect();
        let name = if canary { format!("canary {}", short(&latest)) } else { latest.clone() };
        Ok(Latest { name, available: have != latest, built, changes })
    }

    /// The last commit of master, unless only docs changed since GitHub's build: those are not built.
    /// The same as in app/release/launcher.sh.
    fn tip(&self, repository: &str, built: &str) -> Result<String, String> {
        let last = self.gh(&["api", &format!("repos/{repository}/commits/master"), "-q", ".sha"])?;
        if built.is_empty() || built == last {
            return Ok(last);
        }
        let compare = format!("repos/{repository}/compare/{built}...{last}");
        let files = self.gh(&["api", &compare, "-q", ".files[].filename"]).unwrap_or_default();
        let docs = !files.is_empty() && files.lines().all(|f| f.starts_with("docs/") || f.ends_with(".md"));
        Ok(if docs { built.into() } else { last })
    }

    /// Installs the newest version of the channel, or one commit. Returns when it is installed.
    pub fn start(&self, channel: &str, commit: Option<&str>) -> Result<(), String> {
        // The log of another build would be shown as this one's.
        let _ = fs::remove_file(&self.log);
        let mut command = spawn::command(&self.launcher);
        match commit {
            Some(commit) => command.args(["--install", commit]),
            None => command.arg("--update").env(CHANNEL, channel),
        };
        let out = command.stdin(Stdio::null()).output().map_err(|_| NO_UPDATER.to_string())?;
        if out.status.success() {
            return Ok(());
        }
        let said = [out.stdout, out.stderr].concat();
        Err(format!("The update failed. {}", String::from_utf8_lossy(&said).trim()))
    }

    /// The end of the log of a build on this computer. Empty when nothing was built.
    pub fn log(&self) -> String {
        let text = fs::read(&self.log).unwrap_or_default();
        let text = String::from_utf8_lossy(&text);
        let lines: Vec<_> = text.lines().collect();
        lines[lines.len().saturating_sub(200)..].join("\n")
    }

    /// Writes down what the running package is, and adds the launcher: what install.sh does.
    #[cfg(target_os = "macos")]
    pub fn register(&self, package: &std::path::Path) -> std::io::Result<()> {
        fs::create_dir_all(&self.share)?;
        if let Some(bin) = self.launcher.parent() {
            fs::create_dir_all(bin)?;
        }
        // In one step, because the old one may be running.
        let new = self.launcher.with_extension("new");
        fs::copy(package.join("launcher"), &new)?;
        fs::rename(new, &self.launcher)?;
        fs::copy(package.join("repository"), self.share.join("repository"))?;
        fs::copy(package.join("version"), self.share.join("version")).map(drop)
    }

    /// Gets a newer version for the next start, unless automatic updates are off.
    #[cfg(target_os = "macos")]
    pub fn in_background(&self) {
        // If this fails the app stays as it is.
        if let Ok(mut child) = quiet(spawn::command(&self.launcher).arg("--auto-update")).spawn() {
            std::thread::spawn(move || child.wait());
        }
    }

    /// Starts the installed app, to take this one's place.
    pub fn reopen(&self) -> Result<(), String> {
        let mut command = spawn::command(&self.launcher);
        quiet(command.arg("--no-update"));
        // Its own group, so that closing this one does not take it along.
        #[cfg(unix)]
        std::os::unix::process::CommandExt::process_group(&mut command, 0);
        command.spawn().map(drop).map_err(|e| format!("The app could not be started again: {e}"))
    }
}

fn quiet(command: &mut Command) -> &mut Command {
    command.stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null())
}

/// Commits are shown short; tags and "local" as they are.
fn short(version: &str) -> String {
    let commit = version.len() == 40 && version.bytes().all(|b| b.is_ascii_hexdigit());
    version.chars().take(if commit { 7 } else { version.len() }).collect()
}

/// With a `gh` and a launcher that only pretend.
#[cfg(all(test, unix))]
mod tests {
    use super::*;
    use std::os::unix::fs::PermissionsExt;
    use std::path::Path;

    fn script(path: &Path, body: &str) {
        fs::write(path, format!("#!/bin/sh\n{body}\n")).unwrap();
        fs::set_permissions(path, fs::Permissions::from_mode(0o755)).unwrap();
    }

    /// A home with `version` installed, and what `gh` answers.
    fn home(name: &str, version: &str, gh: &str) -> (PathBuf, Updates) {
        let home = std::env::temp_dir().join(format!("app-update-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&home);
        let share = home.join(".local/share").join(SLUG);
        fs::create_dir_all(&share).unwrap();
        fs::create_dir_all(home.join(".local/bin")).unwrap();
        fs::write(share.join("version"), format!("{version}\n")).unwrap();
        fs::write(share.join("repository"), "me/app\n").unwrap();
        script(&home.join("gh"), gh);
        let updates = Updates::at(home.clone(), home.join("gh"));
        (home, updates)
    }

    #[test]
    fn a_newer_release_is_found_and_installed() {
        let gh = r#"case "$*" in
"release view -R"*) echo v0.2.0 ;;
*commits/v0.1.0*) echo bbb ;;
*) printf 'aaa\t2026-02-02T00:00:00Z\tNewer\nbbb\t2026-01-01T00:00:00Z\tOlder\n' ;;
esac"#;
        let (home, updates) = home("release", "v0.1.0", gh);
        script(&updates.launcher, &format!("echo v0.2.0 >'{}'", updates.share.join("version").display()));
        let latest = updates.check("stable").unwrap();
        assert!(latest.available && latest.built);
        assert_eq!(latest.changes.iter().map(|c| c.new).collect::<Vec<_>>(), [true, false]);
        assert!(!updates.ready());
        updates.start("stable", None).unwrap();
        assert!(updates.ready());
        assert_eq!(updates.installed(), "v0.2.0");
        fs::remove_dir_all(home).unwrap();
    }

    /// Canary: GitHub built `aaa`, and master is at `bbb`, which changed `file`.
    fn canary(file: &str) -> Latest {
        let gh = format!(
            r#"case "$*" in
"release view canary"*) echo aaa ;;
*commits/master*) echo bbb ;;
*compare/aaa...bbb*) echo {file} ;;
*commits/aaa*) echo aaa ;;
*) printf 'bbb\t2026-02-02T00:00:00Z\tNewer\naaa\t2026-01-01T00:00:00Z\tOlder\n' ;;
esac"#
        );
        let (home, updates) = home(&file.replace('/', "-"), "aaa", &gh);
        let latest = updates.check("canary").unwrap();
        fs::remove_dir_all(home).unwrap();
        latest
    }

    #[test]
    fn a_commit_without_a_build_is_built_here() {
        let latest = canary("app/client/App.tsx");
        assert!(latest.available && !latest.built);
        assert_eq!(latest.name, "canary bbb");
    }

    #[test]
    fn docs_alone_are_no_update() {
        assert!(!canary("docs/info.md").available);
    }

    #[test]
    fn says_why_there_is_no_update() {
        let (home, updates) = home("none", "v0.1.0", "echo 'release not found' >&2; exit 1");
        assert_eq!(updates.check("stable").unwrap_err(), "There is no release yet.");
        fs::write(updates.share.join("version"), "local").unwrap();
        assert_eq!(updates.check("stable").unwrap_err(), NO_UPDATER);
        fs::remove_dir_all(home).unwrap();
    }
}

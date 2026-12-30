# Updates

The app updates itself where it is, on Linux and macOS. **Settings > Updates** and the `{{SLUG}}` command do the same, since the window only runs the command.

## The page

| Part | Does |
| --- | --- |
| Installed | The version, and what the last check or update said |
| **Check now** | Asks GitHub. Opening the page does too |
| **Update now** | Downloads the newest build of the channel and installs it |
| **Build here** | In its place when GitHub has no build yet: builds that commit on this computer |
| Install a commit | Builds any commit of the repository, such as one of a pull request |
| Build log | The end of the log, live, while something is built |
| Recent changes | The last 10 commits, with the ones not installed marked as new |

- Work goes on in the window during an update, and closing Settings does not stop it.
- Nothing restarts by itself. The title bar says **Updated, restart to apply**, and the page has **Restart**.
- Options: `update.channel` (`stable`, `canary`) and `update.auto` (`true`).

## Channels

- **stable** follows the newest `v*` release.
- **canary** follows the last commit of `master`. Commits that change only docs do not count.
- An app opened from the menu gets a newer build in the background, for the next start. It never builds in the background.
- After **Install a commit**, automatic updates go back to the channel's newest. Turn them off to stay on it.

## The command

| Command | Does |
| --- | --- |
| `{{SLUG}}` | Opens the app |
| `{{SLUG}} --no-update` | Opens it without looking for a newer version |
| `{{SLUG}} --update` | Updates now |
| `{{SLUG}} --install <commit>` | Builds a commit here and installs it |

## Building here

`app/release/launcher.sh` builds in a clone of its own, `~/.cache/{{SLUG}}/source`, so no checkout is touched. What is missing gets installed first (`app/release/deps.sh`): system libraries, which ask for the password, rustup and Node. The log is `build.log` beside it. Commits that are on no branch or tag, such as those of forks, are refused.

## Needs

- [`gh`](https://cli.github.com), signed in. That also covers private repositories.
- `git`, to build here.
- A copy built with `npm run install-app` or run with `npm run app` does not update itself, so that nobody's work is replaced.
- Windows only shows where to get the installer.

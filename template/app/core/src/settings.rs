//! The person's settings: `settings.json`, and `settings.local.json` for what counts on this computer only.

use serde::Serialize;
use serde_json::{Map, Value};
use std::fs;
use std::io::ErrorKind;
use std::path::PathBuf;

const SLUG: &str = "{{SLUG}}";
/// Names another folder, such as while developing.
const FOLDER: &str = "{{ENV}}_SETTINGS";
const FILE: &str = "settings.json";
const LOCAL: &str = "settings.local.json";

pub struct Settings {
    folder: PathBuf,
}

#[derive(Debug, Serialize)]
pub struct Stored {
    pub path: String,
    /// Also names that this version does not know: they are kept.
    pub values: Map<String, Value>,
}

impl Settings {
    pub fn find() -> Result<Self, String> {
        let set = |name| std::env::var_os(name).filter(|v| !v.is_empty()).map(PathBuf::from);
        let system = if cfg!(windows) { set("APPDATA") } else { set("XDG_CONFIG_HOME") };
        set(FOLDER)
            .or(system.map(|c| c.join(SLUG)))
            .or(set("HOME").map(|h| h.join(".config").join(SLUG)))
            .map(|folder| Self { folder })
            .ok_or("there is no home folder".into())
    }

    fn values(&self, file: &str) -> Result<Map<String, Value>, String> {
        match fs::read_to_string(self.folder.join(file)) {
            Ok(text) => serde_json::from_str(&text).map_err(|e| format!("{file} has a mistake: {e}")),
            Err(e) if e.kind() == ErrorKind::NotFound => Ok(Map::new()),
            Err(e) => Err(format!("{file} could not be read: {e}")),
        }
    }

    pub fn read(&self) -> Result<Stored, String> {
        let mut values = self.values(FILE)?;
        values.extend(self.values(LOCAL)?);
        Ok(Stored { path: self.folder.join(FILE).to_string_lossy().into(), values })
    }

    /// `None` removes the setting, so that the default counts. A file with a mistake is not overwritten.
    pub fn set(&self, key: &str, value: Option<Value>) -> Result<Stored, String> {
        let file = if self.values(LOCAL)?.contains_key(key) { LOCAL } else { FILE };
        let mut values = self.values(file)?;
        match value {
            Some(value) => values.insert(key.into(), value),
            None => values.remove(key),
        };
        self.save(file, &values)?;
        self.read()
    }

    /// In one step, so that a crash cannot leave half a file. A symlink stays one.
    fn save(&self, file: &str, values: &Map<String, Value>) -> Result<(), String> {
        let text = serde_json::to_string_pretty(values).map_err(|e| e.to_string())? + "\n";
        let path = self.folder.join(file);
        let path = fs::canonicalize(&path).unwrap_or(path);
        let temporary = path.with_extension("json.new");
        fs::create_dir_all(&self.folder)
            .and_then(|()| fs::write(&temporary, text))
            .and_then(|()| fs::rename(&temporary, &path))
            .map_err(|e| format!("{file} could not be saved: {e}"))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn empty(name: &str) -> Settings {
        let folder = std::env::temp_dir().join(format!("app-settings-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&folder);
        Settings { folder }
    }

    #[test]
    fn keeps_what_it_does_not_know_and_resets() {
        let settings = empty("set");
        settings.set("from.another.version", Some(1.into())).unwrap();
        settings.set("appearance.glow", Some(false.into())).unwrap();
        assert_eq!(settings.read().unwrap().values["appearance.glow"], false);
        let left = settings.set("appearance.glow", None).unwrap().values;
        assert_eq!(Value::Object(left), serde_json::json!({ "from.another.version": 1 }));
        fs::remove_dir_all(settings.folder).unwrap();
    }

    #[test]
    fn this_computers_values_win_and_stay_here() {
        let settings = empty("local");
        settings.set("appearance.theme", Some("dark".into())).unwrap();
        fs::write(settings.folder.join(LOCAL), r#"{ "appearance.theme": "light" }"#).unwrap();
        assert_eq!(settings.read().unwrap().values["appearance.theme"], "light");
        settings.set("appearance.theme", Some("darcula".into())).unwrap();
        assert_eq!(settings.values(FILE).unwrap()["appearance.theme"], "dark");
        assert_eq!(settings.values(LOCAL).unwrap()["appearance.theme"], "darcula");
        fs::remove_dir_all(settings.folder).unwrap();
    }

    #[test]
    fn a_file_with_a_mistake_is_not_overwritten() {
        let settings = empty("mistake");
        fs::create_dir_all(&settings.folder).unwrap();
        fs::write(settings.folder.join(FILE), "{ \"a\": 1,\n oops }").unwrap();
        let why = settings.set("a", Some(2.into())).unwrap_err();
        assert!(why.contains("line 2"), "{why}");
        assert!(fs::read_to_string(settings.folder.join(FILE)).unwrap().contains("oops"));
        fs::remove_dir_all(settings.folder).unwrap();
    }
}

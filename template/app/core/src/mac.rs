//! What an app opened from Finder or the Dock needs on macOS. Linux has the launcher for this.

use crate::update::Updates;
use std::env;
use std::path::PathBuf;

/// Tells the launcher which app to replace on update.
const APP: &str = "{{ENV}}_APP";

/// Call first in `main`, while there is one thread.
pub fn prepare() {
    // An app opened from the Dock does not see Homebrew, where `gh` is.
    let path = env::var_os("PATH").unwrap_or_default();
    let homebrew = ["/opt/homebrew/bin", "/usr/local/bin"].map(PathBuf::from);
    if let Ok(path) = env::join_paths(env::split_paths(&path).chain(homebrew)) {
        // SAFETY: no other thread exists yet.
        unsafe { env::set_var("PATH", path) };
    }
    let Some(app) = bundle() else { return };
    // One running from a disk image stays as it is.
    let place = app.to_string_lossy();
    if place.starts_with("/Volumes/") || place.contains("/AppTranslocation/") {
        return;
    }
    // SAFETY: no other thread exists yet.
    unsafe { env::set_var(APP, &app) };
    // A packaged app says what it is, so one dragged out of a .dmg updates too.
    let package = app.join("Contents/Resources/package");
    let updates = Updates::find();
    if package.is_dir() && updates.register(&package).is_ok() {
        updates.in_background();
    }
}

/// The `.app` this process runs from.
fn bundle() -> Option<PathBuf> {
    let exe = env::current_exe().ok()?;
    let app = exe.parent()?.parent()?.parent()?;
    app.extension().is_some_and(|e| e == "app").then(|| app.to_path_buf())
}

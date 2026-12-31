// No console window on Windows.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

//! The window. Each command hands over to a module, and anything heavy belongs in one.

use settings::{Settings, Stored};
use std::sync::Mutex;
use tauri::State;
use update::{Latest, Updates};

#[cfg(target_os = "linux")]
mod linux;
#[cfg(target_os = "macos")]
mod mac;
mod settings;
mod spawn;
mod update;

type Reply<T> = Result<T, String>;

#[tauri::command(async)]
fn settings(settings: State<Mutex<Settings>>) -> Reply<Stored> {
    settings.lock().unwrap_or_else(|e| e.into_inner()).read()
}

/// `value` left out puts the setting back to its default.
#[tauri::command(async)]
fn set_setting(settings: State<Mutex<Settings>>, key: String, value: Option<serde_json::Value>) -> Reply<Stored> {
    settings.lock().unwrap_or_else(|e| e.into_inner()).set(&key, value)
}

#[tauri::command]
fn update_installed(updates: State<Updates>) -> String {
    updates.installed()
}

/// Whether another version replaced this one while it was running.
#[tauri::command]
fn update_ready(updates: State<Updates>) -> bool {
    updates.ready()
}

#[tauri::command(async)]
fn update_check(updates: State<Updates>, channel: String) -> Reply<Latest> {
    updates.check(&channel)
}

/// Returns when it is installed, which takes minutes if it is built here.
#[tauri::command(async)]
fn update_start(updates: State<Updates>, channel: String, commit: Option<String>) -> Reply<()> {
    updates.start(&channel, commit.as_deref())
}

#[tauri::command]
fn update_log(updates: State<Updates>) -> String {
    updates.log()
}

#[tauri::command]
fn update_restart(app: tauri::AppHandle, updates: State<Updates>) -> Reply<()> {
    updates.reopen()?;
    app.exit(0);
    Ok(())
}

/// Whether the page can round the window's corners. Only Linux asks.
struct Transparent(bool);

#[tauri::command]
fn window_transparent(transparent: State<Transparent>) -> bool {
    transparent.0
}

fn main() {
    // Before any thread is started: these change the environment.
    #[cfg(target_os = "linux")]
    let transparent = linux::prepare();
    #[cfg(not(target_os = "linux"))]
    let transparent = false;
    #[cfg(target_os = "macos")]
    mac::prepare();
    #[allow(unused_mut)]
    let mut context = tauri::generate_context!();
    #[cfg(target_os = "linux")]
    if !transparent {
        for window in &mut context.config_mut().app.windows {
            window.transparent = false;
            window.background_color = Some(tauri::utils::config::Color(0x1e, 0x1f, 0x22, 0xff));
        }
    }
    tauri::Builder::default()
        .manage(Transparent(transparent))
        .manage(Mutex::new(Settings::find().expect("there is no home folder")))
        .manage(Updates::find())
        .invoke_handler(tauri::generate_handler![
            settings,
            set_setting,
            update_installed,
            update_ready,
            update_check,
            update_start,
            update_log,
            update_restart,
            window_transparent
        ])
        .run(context)
        .expect("the app could not start");
}

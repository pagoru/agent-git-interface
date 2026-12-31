/** Updates: app/core/src/update.rs, which runs the `{{SLUG}}` command. See docs/ui/updates.md. */
import { invoke } from "@tauri-apps/api/core";
import { useSyncExternalStore } from "react";

export type Change = { commit: string; subject: string; when: string; new: boolean };
/** `built`: GitHub has a build of it. Otherwise updating builds it on this computer. */
export type Latest = { name: string; available: boolean; built: boolean; changes: Change[] };

export const installed = () => invoke<string>("update_installed");
export const check = (channel: string) => invoke<Latest>("update_check", { channel });
export const buildLog = () => invoke<string>("update_log");
export const restart = () => invoke<void>("update_restart");

let ready = false;
/** The update under way, kept here so that closing Settings does not lose it. */
let running: Promise<void> | undefined;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => (listeners.add(listener), () => void listeners.delete(listener));

/** Also notices what was installed in the background. */
const look = () =>
  invoke<boolean>("update_ready").then((now) => {
    if (now === ready) return;
    ready = now;
    tell();
  }, () => {});
setInterval(look, 30_000);
window.addEventListener("focus", look);

/** Installs the newest version of the channel, or one commit. */
export function start(channel: string, commit?: string) {
  running ??= invoke<void>("update_start", { channel, commit }).then(look).finally(() => {
    running = undefined;
    tell();
  });
  tell();
  return running;
}

export const useUpdating = () => useSyncExternalStore(subscribe, () => running);
/** A newer version is installed and waits for a restart. */
export const useUpdateReady = () => useSyncExternalStore(subscribe, () => ready);

/** The settings in use. Changes show at once, and are then saved (app/core/src/settings.rs). */
import { invoke } from "@tauri-apps/api/core";
import { useSyncExternalStore } from "react";
import { checked, definition, keys, type Key, type Value, type Values } from "./schema";

/** What the core sends. `values` is the file as it is, with what other versions added. */
type Stored = { path: string; values: Record<string, unknown> };
export type State = Stored & { used: Values; error: string };

const usedOf = (values: Record<string, unknown>) => Object.fromEntries(keys.map((k) => [k, checked(k, values[k])])) as Values;

let state: State = { path: "", values: {}, used: usedOf({}), error: "" };
const listeners = new Set<() => void>();
/** Changes not saved yet, by key: a slider sends many, and only the last one is written. */
const waiting = new Map<Key, number>();

/** Settings only change tokens, so no component knows about them. */
function apply(values: Values) {
  const root = document.documentElement;
  const put = (name: string, value: string) => (value ? root.style.setProperty(name, value) : root.style.removeProperty(name));
  root.dataset.theme = values["appearance.theme"];
  root.dataset.glow = String(values["appearance.glow"]);
  // Only a changed accent overrides tokens.css. Darker for buttons, whose text is white.
  const accent = values["appearance.accent"] === definition("appearance.accent").default ? "" : values["appearance.accent"];
  put("--accent", accent);
  put("--button", accent && `oklch(from ${accent} min(l, 0.5) c h)`);
  put("--radius", `${values["appearance.cornerRadius"]}px`);
  put("--glow-strength", String(values["appearance.glowStrength"] / 100));
  put("--panel", `${values["appearance.panelOpacity"]}%`);
  put("--panel-blur", `${values["appearance.panelBlur"]}px`);
}

function set(next: Partial<State>) {
  state = { ...state, ...next };
  state.used = usedOf(state.values);
  apply(state.used);
  listeners.forEach((listener) => listener());
}

/** Takes what was saved, without undoing changes that are still waiting. */
function saved(stored: Stored) {
  const values = { ...stored.values };
  for (const key of waiting.keys()) {
    if (key in state.values) values[key] = state.values[key];
    else delete values[key];
  }
  set({ ...stored, values, error: "" });
}

/** The last good settings stay in use. */
const failed = (e: unknown) => set({ error: String(e) });

export const reload = () => invoke<Stored>("settings").then(saved, failed);

export async function loadSettings() {
  apply(state.used);
  // Picks up edits made by hand.
  window.addEventListener("focus", () => void reload());
  await reload();
}

/** Sets one setting, or puts it back to its default with `undefined`. */
export function update(key: Key, value: Value | undefined) {
  const values = { ...state.values };
  if (value === undefined) delete values[key];
  else values[key] = value;
  clearTimeout(waiting.get(key));
  const timer = window.setTimeout(() => {
    // Until the answer is here, a file read meanwhile still has the old value.
    const done = () => waiting.get(key) === timer && waiting.delete(key);
    void invoke<Stored>("set_setting", { key, value }).then(
      (stored) => (done(), saved(stored)),
      (e) => (done(), void reload().then(() => failed(e))),
    );
  }, 300);
  waiting.set(key, timer);
  set({ values });
}

export const useSettings = () =>
  useSyncExternalStore((listener) => (listeners.add(listener), () => void listeners.delete(listener)), () => state);

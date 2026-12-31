/** The window's own title bar: logo and name, then the actions, Settings and the window buttons. */
import { getCurrentWindow } from "@tauri-apps/api/window";
import { icons, logo } from "./icons";
import { keys, MAC } from "./keys";
import { restart, useUpdateReady } from "./updates";

function WindowButtons() {
  // macOS draws its own, at the left.
  if (MAC) return null;
  const w = getCurrentWindow();
  return (
    <>
      <button title="Minimize" aria-label="Minimize" onClick={() => w.minimize()}>{icons.minimize}</button>
      <button title="Maximize" aria-label="Maximize" onClick={() => w.toggleMaximize()}>{icons.maximize}</button>
      <button title="Close" aria-label="Close" onClick={() => w.close()}>{icons.close}</button>
    </>
  );
}

export function TitleBar({ onSettings }: { onSettings: () => void }) {
  const updated = useUpdateReady();
  return (
    <header className="titlebar" data-tauri-drag-region>
      {logo}
      <strong>{{NAME}}</strong>
      <div className="grow" data-tauri-drag-region />
      {updated && <button className="primary" title="A new version is installed" onClick={() => void restart()}>Updated, restart to apply</button>}
      <button title={keys("Settings (Ctrl+,)")} aria-label="Settings" onClick={onSettings}>{icons.settings}</button>
      <WindowButtons />
    </header>
  );
}

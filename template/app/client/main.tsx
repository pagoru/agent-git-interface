import { createRoot } from "react-dom/client";
import { App } from "./App";
import { MAC } from "./keys";
import { watchRoundedWindow } from "./roundedWindow";
import { loadSettings } from "./settings/store";
import "./tokens.css";
import "./app.css";
import "./settings/settings.css";
import "./glass.css";

document.documentElement.classList.toggle("mac", MAC);
// The web view's own menu (with Reload) only stays where text is typed or selected.
window.addEventListener("contextmenu", (e) => {
  const typing = (e.target as Element).closest("input, textarea, [contenteditable]");
  if (!typing && !getSelection()?.toString()) e.preventDefault();
});

// The window's shape and the settings first, so that nothing shows in the default look. A failure never blocks the app.
void Promise.allSettled([watchRoundedWindow(), loadSettings()]).then(() => {
  // The window shows from here on (app.css).
  document.documentElement.classList.add("ready");
  createRoot(document.getElementById("root")!).render(<App />);
});

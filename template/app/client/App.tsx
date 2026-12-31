import { useEffect, useState } from "react";
import { MAC } from "./keys";
import { Settings } from "./settings/Settings";
import type { Page } from "./settings/schema";
import { TitleBar } from "./TitleBar";

export function App() {
  /** The page of Settings that is open, if any. */
  const [settings, setSettings] = useState<Page>();
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "," || !(MAC ? e.metaKey : e.ctrlKey)) return;
      e.preventDefault();
      setSettings((open) => open ?? "appearance");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <div className="app">
      <TitleBar onSettings={() => setSettings("appearance")} />
      {/* Your app goes here: one element per card. */}
      <main>
        <aside className="card side">
          <h2>List</h2>
          <p className="dim">What there is to work on.</p>
        </aside>
        <section className="card work">
          <h2>{{NAME}}</h2>
          <p className="dim">Start in <code>app/client/App.tsx</code>.</p>
          <div className="row">
            <button className="primary" onClick={() => setSettings("appearance")}>Choose a look</button>
            <button className="line" onClick={() => setSettings("update")}>Check for updates</button>
          </div>
        </section>
      </main>
      {settings && <Settings start={settings} onClose={() => setSettings(undefined)} />}
    </div>
  );
}

/** The Settings dialog. Changes apply as they are made. See docs/ui/settings.md. */
import { useEffect, useRef, useState } from "react";
import { icons } from "../icons";
import { definition, keys, pages, type Key, type Page, type Value } from "./schema";
import { reload, update, useSettings, type State } from "./store";
import { UpdatePanel } from "./UpdatePanel";

export function Settings({ start, onClose }: { start: Page; onClose: () => void }) {
  const state = useSettings();
  const [page, setPage] = useState(start);
  const [query, setQuery] = useState("");
  /** Appearance can stand to the side, to see each change on the app. */
  const [peek, setPeek] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const searching = words.length > 0;
  const aside = peek && !searching && page === "appearance";
  /** A setting fits when each word is in its name, description or key, or in the name of its page. */
  const found = (id: Page, label: string) =>
    keys.filter((key) => {
      const it = definition(key);
      const text = `${it.label} ${it.description} ${key} ${label}`.toLowerCase();
      return key.startsWith(`${id}.`) && words.every((word) => text.includes(word));
    });
  const shown = pages.filter(({ id, label }) => (searching ? found(id, label).length > 0 : id === page));

  useEffect(() => {
    void reload();
    const before = document.activeElement as HTMLElement | null;
    dialog.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      before?.focus();
    };
  }, []);

  return (
    <div className={aside ? "backdrop aside" : "backdrop"} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="settings" role="dialog" aria-modal={!aside} aria-label="Settings" tabIndex={-1} ref={dialog}>
        <button className="close" title="Close (Esc)" aria-label="Close" onClick={onClose}>{icons.close}</button>
        <nav>
          <label className="query">
            {icons.search}
            <input
              placeholder="Search settings"
              aria-label="Search settings"
              spellCheck={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && query && (setQuery(""), e.stopPropagation())}
            />
          </label>
          {pages.map(({ id, label }) => (
            <button
              key={id}
              aria-current={!searching && id === page ? "page" : undefined}
              disabled={searching && !found(id, label).length}
              onClick={() => (setQuery(""), setPage(id), setPeek(false))}
            >
              {label}
            </button>
          ))}
          <p className="file">{state.path}</p>
        </nav>
        <div className="page">
          {state.error && <p className="error" role="alert">{state.error}</p>}
          {!shown.length && <p className="dim none">No settings match “{query}”</p>}
          {shown.map(({ id, label }) => (
            <section key={id}>
              <h2>
                {label}
                {!searching && id === "appearance" && <button className="line" onClick={() => setPeek(!peek)}>{peek ? "Back to Settings" : "See on app"}</button>}
              </h2>
              {!searching && id === "update" && <UpdatePanel channel={state.used["update.channel"]} />}
              <div className="group">
                {found(id, label).map((key) => <Option key={key} name={key} state={state} />)}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function Option({ name, state }: { name: Key; state: State }) {
  const it = definition(name);
  const modified = name in state.values;
  return (
    <div className={`option${it.type === "theme" ? " wide" : ""}${modified ? " modified" : ""}`}>
      <div className="about">
        <div className="title">
          {it.label}
          {modified && <button className="reset" aria-label={`Reset ${it.label}`} onClick={() => update(name, undefined)}>Reset</button>}
        </div>
        <p>{it.description}</p>
        <code>{name}</code>
      </div>
      <Control name={name} value={state.used[name]} />
    </div>
  );
}

function Control({ name, value }: { name: Key; value: Value }) {
  const it = definition(name);
  switch (it.type) {
    case "boolean":
      return <button className="switch" role="switch" aria-label={it.label} aria-checked={value === true} onClick={() => update(name, value !== true)} />;
    case "number":
      return (
        <div className="slider">
          <input type="range" aria-label={it.label} min={it.min} max={it.max} value={Number(value)} onChange={(e) => update(name, e.target.valueAsNumber)} />
          <output>{value}{it.unit === "%" ? "%" : ` ${it.unit}`}</output>
        </div>
      );
    case "color":
      return <input type="color" aria-label={it.label} value={String(value)} onChange={(e) => update(name, e.target.value)} />;
    case "choice":
      return (
        <select aria-label={it.label} value={String(value)} onChange={(e) => update(name, e.target.value)}>
          {Object.entries(it.options).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      );
    case "theme":
      return (
        <div className="themes" role="radiogroup" aria-label={it.label}>
          {Object.entries(it.options).map(([id, label]) => (
            <button key={id} role="radio" aria-checked={value === id} onClick={() => update(name, id)}>
              {/* A tiny window, in the colors of its own data-theme. */}
              <span className="sample" data-theme={id}><span /><span /></span>
              {label}
            </button>
          ))}
        </div>
      );
  }
}

/** Settings > Updates: the installed version, the newest one and what changed. See docs/ui/updates.md. */
import { useEffect, useRef, useState } from "react";
import { buildLog, check, installed, restart, start, useUpdateReady, useUpdating, type Latest } from "../updates";

export function UpdatePanel({ channel }: { channel: string }) {
  const [version, setVersion] = useState("");
  const [latest, setLatest] = useState<Latest>();
  const [checking, setChecking] = useState(false);
  const [problem, setProblem] = useState("");
  const [commit, setCommit] = useState("");
  const [log, setLog] = useState("");
  const ready = useUpdateReady();
  const updating = useUpdating();
  /** Only the last check counts: the channel can change while one runs. */
  const asked = useRef(0);

  function look() {
    const id = ++asked.current;
    setChecking(true);
    setProblem("");
    check(channel)
      .then((found) => id === asked.current && setLatest(found), (e) => id === asked.current && (setLatest(undefined), setProblem(String(e))))
      .finally(() => id === asked.current && setChecking(false));
  }
  useEffect(look, [channel]);
  useEffect(() => void installed().then(setVersion, () => {}), [ready]);
  // Also follows an update that was started before Settings was opened.
  useEffect(() => {
    if (!updating) return;
    let here = true;
    const read = () => void buildLog().then((text) => here && setLog(text), () => {});
    setProblem("");
    setLog("");
    updating.catch((e) => here && (setProblem(String(e)), read()));
    const timer = setInterval(read, 1000);
    return () => {
      clearInterval(timer);
      // The result can still arrive just after `updating` ends.
      setTimeout(() => (here = false), 1000);
    };
  }, [updating]);

  /** The log stays at its end, where the news is. */
  const end = useRef<HTMLPreElement>(null);
  useEffect(() => void end.current?.scrollTo(0, end.current.scrollHeight), [log]);

  // A failure shows through the effect above.
  const install = (hash?: string) => void start(channel, hash).catch(() => {});
  const build = !!latest?.available && !latest.built;
  const status = updating
    ? "Updating… A build on this computer takes a few minutes. You can keep working."
    : checking
      ? "Checking…"
      : ready
        ? "A new version is installed. Restart to use it."
        : !latest
          ? ""
          : !latest.available
            ? "Up to date."
            : `${latest.name} is available.${build ? " GitHub has no build of it yet." : ""}`;

  return (
    <>
      <div className="group">
        <div className="option">
          <div className="about">
            <div className="title">Installed: {version}</div>
            <p className={problem ? "error" : undefined} role="status">{problem || status}</p>
          </div>
          <div className="actions">
            <button className="line" disabled={checking || !!updating} onClick={look}>Check now</button>
            {ready && !updating ? (
              <button className="primary" onClick={() => void restart().catch((e) => setProblem(String(e)))}>Restart</button>
            ) : (
              <button className="primary" disabled={checking || !!updating || !latest?.available} onClick={() => install()}>
                {updating ? "Updating…" : build ? "Build here" : "Update now"}
              </button>
            )}
          </div>
        </div>
        <form className="option" onSubmit={(e) => (e.preventDefault(), install(commit.trim()))}>
          <div className="about">
            <div className="title">Install a commit</div>
            <p>Builds any commit on this computer, such as one of a pull request.</p>
          </div>
          <div className="actions">
            <input aria-label="Commit" placeholder="Commit hash" spellCheck={false} value={commit} onChange={(e) => setCommit(e.target.value)} />
            <button className="line" disabled={!!updating || !/^[0-9a-f]{7,40}$/i.test(commit.trim())}>Build here</button>
          </div>
        </form>
      </div>
      {log && (
        <details open>
          <summary>Build log</summary>
          <pre className="log" ref={end}>{log}</pre>
        </details>
      )}
      {!!latest?.changes.length && (
        <>
          <h3>Recent changes</h3>
          <div className="group">
            {latest.changes.map((change) => (
              <div className={change.new ? "option modified" : "option"} key={change.commit}>
                <span>{change.subject}</span>
                <span className="dim date">{change.new && "new · "}{new Date(change.when).toLocaleDateString("en-US")}</span>
              </div>
            ))}
          </div>
        </>
      )}
      <h3>Options</h3>
    </>
  );
}

/** Uses the real app like a person would, through WebKit's WebDriver (Linux): run.mjs [binary] [folder for pictures] */
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const binary = resolve(process.argv[2] ?? "app/core/target/debug/{{SLUG}}");
const shots = process.argv[3] && resolve(process.argv[3]);
if (shots) mkdirSync(shots, { recursive: true });
const settings = mkdtempSync(join(tmpdir(), "app-e2e-"));
const port = 4460;
const driver = spawn("WebKitWebDriver", [`--port=${port}`], { stdio: "inherit", env: { ...process.env, {{ENV}}_SETTINGS: settings, TAURI_AUTOMATION: "true", TAURI_WEBVIEW_AUTOMATION: "true" } });

const pause = (ms) => new Promise((done) => setTimeout(done, ms));
async function call(method, path, body) {
  const reply = await fetch(`http://127.0.0.1:${port}${path}`, { method, body: body && JSON.stringify(body) });
  const { value } = await reply.json();
  if (!reply.ok) throw new Error(`${method} ${path}: ${value.message}`);
  return value;
}
let session;
const on = (method, path, body) => call(method, `/session/${session}${path}`, body);
const js = (script, ...args) => on("POST", "/execute/sync", { script, args });
async function until(what, check) {
  for (let i = 0; i < 100; i++) {
    const found = await check();
    if (found) return found;
    await pause(100);
  }
  throw new Error(`Waited 10 s for ${what}`);
}
/** Clicks the first enabled element that fits, by CSS selector and text. */
async function click(css, text = "") {
  const element = await until(`${css} ${text}`, () =>
    js("return [...document.querySelectorAll(arguments[0])].find((e) => !e.disabled && e.innerText.includes(arguments[1])) ?? null", css, text));
  await on("POST", `/element/${Object.values(element)[0]}/click`, {});
}
const press = (key) => on("POST", "/actions", { actions: [{ type: "key", id: "keys", actions: [{ type: "keyDown", value: key }, { type: "keyUp", value: key }] }] });
const text = (t) => until(`“${t}”`, () => js("return document.body.innerText.includes(arguments[0])", t));
/** `token` as the page has it now. */
const token = (name) => js("return getComputedStyle(document.documentElement).getPropertyValue(arguments[0]).trim()", name);
const saved = () => JSON.parse(readFileSync(join(settings, "settings.json"), "utf8"));
async function shot(name) {
  if (!shots) return;
  await pause(400);
  writeFileSync(join(shots, `${name}.png`), Buffer.from(await on("GET", "/screenshot"), "base64"));
}
function same(got, want, what) {
  if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
  console.log(`ok: ${what}`);
}

try {
  await until("the driver", () => fetch(`http://127.0.0.1:${port}/status`).then((r) => r.ok, () => false));
  ({ sessionId: session } = await call("POST", "/session", { capabilities: { alwaysMatch: { "webkitgtk:browserOptions": { binary, args: [] } } } }));
  await text("Check for updates");
  await until("round corners", () => js("return document.documentElement.classList.contains('round')"));
  same(await js("return getComputedStyle(document.querySelector('.app'), '::after').paddingTop"), "1px", "the window has a 1 px border in the glow's color");
  await shot("window");

  await click('[aria-label="Settings"]');
  await click('[role="radio"]', "Light");
  same(await js("return document.documentElement.dataset.theme"), "light", "a theme applies at once");
  await until("the file", () => { try { return saved()["appearance.theme"] === "light"; } catch { return false; } });
  await shot("settings-light");
  await click('[aria-label="Reset Theme"]');
  await until("the reset", () => !("appearance.theme" in saved()));
  console.log("ok: a change is saved, and reset takes it out of the file");
  await click("button", "See on app");
  await js("const i = document.querySelector('[aria-label=\"Corner radius\"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, 14); i.dispatchEvent(new Event('input', { bubbles: true }))");
  same(await token("--radius"), "14px", "a slider applies at once");
  await shot("see-on-app");
  await until("the radius in the file", () => saved()["appearance.cornerRadius"] === 14);

  await click("nav button", "Updates");
  await text("Installed:");
  await until("an answer about updates", () => js("return !['', 'Checking…'].includes(document.querySelector('.settings [role=status]').innerText)"));
  await shot("updates");
  await press("\uE00C");
  await until("Settings to close", () => js("return !document.querySelector('.settings')"));
  console.log("ok: Escape closes Settings");
} catch (e) {
  console.error(e);
  await shot("failed").catch(() => {});
  process.exitCode = 1;
} finally {
  if (session) await on("DELETE", "").catch(() => {});
  driver.kill();
  rmSync(settings, { recursive: true, force: true });
}

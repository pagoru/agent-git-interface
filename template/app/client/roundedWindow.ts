/**
 * Linux draws no window frame, so the window is transparent and the page rounds its own corners
 * (the `round` class on <html>, see app.css) and draws its 1 px border (`edge`). Maximized and full
 * screen windows have neither. An opaque window, as with NVIDIA, has the border but stays square.
 * See docs/ui/window.md.
 */
import { invoke } from "@tauri-apps/api/core";
import { currentMonitor, getCurrentWindow } from "@tauri-apps/api/window";

const LINUX = navigator.userAgent.includes("Linux");

/** GTK can still give the old state on the resize event, so it is read again after these times (ms). */
const SETTLE = [0, 120, 400, 1000];

export async function watchRoundedWindow() {
  if (!LINUX) return;
  const appWindow = getCurrentWindow();
  const root = document.documentElement;
  // Square only once the window says so: a square page in a transparent window has black corners.
  const transparent = await invoke<boolean>("window_transparent").catch(() => false);
  const show = (on: boolean) => {
    root.classList.toggle("edge", on);
    root.classList.toggle("round", on && transparent);
  };
  root.classList.add("linux");
  show(true);
  let run = 0;
  const check = async (id: number) => {
    const [maximized, fullscreen, size, monitor] = await Promise.all([
      appWindow.isMaximized(),
      appWindow.isFullscreen(),
      appWindow.innerSize(),
      currentMonitor().catch(() => null),
    ]);
    if (id !== run) return;
    const fills = !!monitor && size.width >= monitor.size.width && size.height >= monitor.size.height;
    show(!maximized && !fullscreen && !fills);
  };
  let timers: number[] = [];
  const schedule = () => {
    const id = ++run;
    timers.forEach(clearTimeout);
    timers = SETTLE.map((ms) => window.setTimeout(() => void check(id).catch(() => {}), ms));
  };
  schedule();
  void appWindow.onResized(schedule);
  void appWindow.onScaleChanged(schedule);
  void appWindow.onFocusChanged(schedule);
}

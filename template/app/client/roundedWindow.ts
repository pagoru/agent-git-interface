/**
 * Linux draws no window frame, so the window is transparent and the page rounds its own corners
 * (the `round` class on <html>, see app.css). Maximized and full screen windows stay square.
 * See docs/ui/window.md.
 */
import { currentMonitor, getCurrentWindow } from "@tauri-apps/api/window";

const LINUX = navigator.userAgent.includes("Linux");

/** GTK can still give the old state on the resize event, so it is read again after these times (ms). */
const SETTLE = [0, 120, 400, 1000];

export function watchRoundedWindow() {
  if (!LINUX) return;
  const appWindow = getCurrentWindow();
  const root = document.documentElement;
  // Square only once the window says so: a square page in a transparent window has black corners.
  root.classList.add("linux", "round");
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
    root.classList.toggle("round", !maximized && !fullscreen && !fills);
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

# Speed

The window opens at once and never waits. Measured in Brisa, on Linux with WebKitGTK.

## Motion

On Linux any change on screen, even a 12 px spinner, makes the web view put the whole window together again. A smooth endless animation does that at the screen's full rate.

- An endless animation uses `steps()`, 12 changes a second at most. Spinners may turn smoothly, as a setting.
- All of them change at the same moments, on one shared clock. Two then cost as much as one.
- What moves on its own gives way to the mouse and the keyboard: from the first key until 3 seconds after the last.
- No transitions on what changes all the time, such as usage bars.
- `prefers-reduced-motion` turns off everything but progress.
- Short transitions (up to 200 ms) are only for `opacity` and `transform`.

With a program running in a terminal, this took moving over a list from 223 to 94 ms, and typing from 338 to 112 ms.

## Start

- Draw nothing until the settings are loaded, so the theme and corners do not change on screen.
- Build only what is on screen. The rest waits its turn, one piece at a time, and none while typing.
- Do not wait for slow answers, such as Git. Show the last known state and correct it.

## Long lists

- Show the first 100 rows or so at once. The rest follow in a React transition, or when the end comes near.
- Memoize rows, with callbacks that keep their identity.
- Use one `Intl.DateTimeFormat`. `toLocaleDateString` makes a new one on every call.
- No `:has()` with a sibling selector on a class that lists share: WebKit then checks the whole window for every row.

## Heavy work

Anything heavy runs in Rust or a worker, never in the interface. It reports as in [tasks.md](tasks.md).

## Measuring

Measure in the real app and its web view, not in Chromium: they differ. Take the median of at least 5 runs, before and after, and write both in the pull request.

# Glow

Soft blobs of color behind the title bar, the gaps and the cards without code. {{NAME}} starts with four that hold still, in tones of its accent (`app/client/app.css`). An app with projects can color them per project, to tell those apart at a glance.

## Colors

- One color per app, its accent, or one per project, from a hash of the project's folder name. The same color fills the project's badge.
- Up to three nearby tones go with it: a little warmer or cooler, lighter or softer.
- A veil of the window color over all of it keeps the title bar readable on any hue.
- A project can have one to four colors of its own, kept in the person's settings and not in the project. Very dark and very light ones are pulled in.

```css
:root {
  --project: oklch(0.58 0.13 var(--project-hue, 260));
  --glow-lightness: 0.6;
  --glow-chroma: 0.16;
}
[data-theme="light"] {
  --project: oklch(0.62 0.14 var(--project-hue, 260));
  --glow-lightness: 0.72;
  --glow-chroma: 0.15;
}
```

## Where it shows

| Through | Not through |
| --- | --- |
| Title bar, gaps, rail | Editors, terminals, images, 3D views |
| Cards of lists and forms, at about 78% `--island` | Text that is read for long |

## Motion

Optional. If they drift:

- The blobs are plain gradients that only move: no blur filter and no repaint.
- They move 6 times a second, in steps. See [speed.md](speed.md).
- They hold still while the mouse or the keyboard is in use, while another app is in front, with reduced motion, and in a window above about 1920 by 1200 CSS pixels.
- A glow that holds still has no animation at all. A paused one still costs a layer per blob.

## Settings

On or off and strength, under Appearance. Speed and number of tones, where the app has them.

The [window's border](window.md#the-border) takes the same colors. With moving blobs a mask fails in WebKitGTK: end the veil 1 px before the edge instead, so that the bare glow shows there.

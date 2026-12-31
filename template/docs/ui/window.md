# Window on each system

The [title bar](layout.md#title-bar) is the app's own, so the frame is too.

| | macOS | Linux | Windows |
| --- | --- | --- | --- |
| Window buttons | The system's, at the left | Drawn, at the right | Drawn, at the right |
| Corners | The system's | Drawn by the page | The system's (Windows 11) |
| Edge | The system's | A [1 px line](#the-border) | The system's |
| Scrollbars | The system's | Drawn | The system's |

## Corners on Linux

- The window is transparent, and the page rounds itself with a class on `<html>`, `round`.
- The radius is the cards' plus the gap, so the curves share a center.
- It is square when maximized or full screen. Read that state again a few times after a resize, since GTK can answer with the old one.
- `body` clips everything, also dialogs and fixed boxes:

```css
html.round body {
  border-radius: calc(var(--radius) + var(--gap));
  overflow: clip;
  contain: paint;
}
```

Without a compositor the corners show black.

### Not with NVIDIA

WebKitGTK does not repaint a transparent window right with NVIDIA's driver (seen on Fedora Wayland, RTX 2070 Super). The window flashes and whole sections go see through, showing the desktop behind.

- If `/proc/driver/nvidia/version` exists, build the window opaque, with its own background color, and never send `round`: it stays square.
- `{{ENV}}_TRANSPARENT` set to `1` or `0` forces it either way, for testing.
- Also set `WEBKIT_DISABLE_DMABUF_RENDERER=1` there, before the first window, or it can stay blank.

`app/core/src/linux.rs` does this.

## The border

Linux windows have no frame and no shadow, so a 1 px line marks the edge over a dark desktop. It has the color of the [glow](glow.md) under it, only more vivid, and is there unless the window is maximized or full screen (`edge` on `<html>`), also on the square windows of NVIDIA. In `app/client/app.css`:

- **Gray:** `body::after`, a border of the text color at 20%, for where there is no glow.
- **Color:** `.app::after`, the gradients of the glow with a higher lightness and chroma, masked to 1 px.

Both are over everything and take no clicks, so dialogs stay inside the line and the layout does not move. With the glow off only the gray stays. There is no setting.

## Scrollbars on Linux

WebKitGTK's own float over the content and can show through menus and dialogs. Bars with `::-webkit-scrollbar` styles are painted with their element, so they do not.

- Thin, 8 px, over a clear track. Always there while something scrolls, brighter under the pointer.
- Do not set `scrollbar-width` or `scrollbar-color` there: they bring back the web view's own.
- `scrollbar-gutter` does nothing for them. A page that must not move sideways uses `overflow-y: scroll`.

## Do not trust Chromium

Check corners, blur, scrollbars and blending in WebKitGTK and in Safari's web view. `mix-blend-mode` and masks over the moving glow fail in WebKitGTK although Chromium shows them well.

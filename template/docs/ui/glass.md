# Glass

What floats over the work is glass: a see-through surface that blurs what is behind it. The window itself is solid.

| Glass | Solid |
| --- | --- |
| Dialogs, Settings, search | Cards with code, terminals, images |
| Panels over a view that fills the window | The view itself |

Menus and hover cards can be either, but the same everywhere in one app.

All of it is in one file, `app/client/glass.css`, imported last so that it wins over each part's own look. A new dialog takes one of the listed classes and needs no style for it.

```css
:root :is(.settings, .dialog, .search) {
  position: relative;
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  border-radius: calc(var(--radius) + 4px);
  background: color-mix(in srgb, var(--island) var(--panel, 62%), transparent);
  box-shadow: 0 16px 48px #0006;
  -webkit-backdrop-filter: blur(var(--panel-blur, 18px)) saturate(1.4);
  backdrop-filter: blur(var(--panel-blur, 18px)) saturate(1.4);
}

/* One light shade behind all of them. */
.backdrop { background: #0005; }
```

## Rules

- The blur is on the box. On a `::before` layer, WebKitGTK also blurs what the dialog itself holds, so its colors bleed around buttons and pictures.
- A `backdrop-filter` becomes the reference for `position: fixed` popups inside. Draw those outside the dialog, in `body`.
- Groups inside glass are `--island` at 55%, and fields `--window` at 70%, so text stays readable.
- Check text over the brightest thing that can be behind it.
- The blur costs GPU time, so it is there only while the dialog is open.
- Opacity (62%) and blur (18 px) are [settings](settings.md#appearance).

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
  z-index: 0;
  border: 1px solid color-mix(in srgb, var(--text) 10%, transparent);
  border-radius: calc(var(--radius) + 4px);
  background: color-mix(in srgb, var(--island) 62%, transparent);
  box-shadow: 0 16px 48px #0006;
}

/* On a layer of its own: on the box, it would move the fixed popups inside it. */
:root :is(.settings, .dialog, .search)::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  backdrop-filter: blur(18px) saturate(1.4);
  pointer-events: none;
}

/* One light shade behind all of them. */
.backdrop { background: #0005; }
```

## Rules

- A `backdrop-filter` on the box itself becomes the reference for `position: fixed` popups inside. That is why it is on `::before`.
- A dialog that scrolls as a whole blurs itself, since a layer would scroll away.
- Groups inside glass are `--island` at 55%, and fields `--window` at 70%, so text stays readable.
- Check text over the brightest thing that can be behind it.
- The blur costs GPU time, so it is there only while the dialog is open.
- Opacity (62%) and blur (18 px) can be settings, from 20 to 100% and 0 to 40 px.

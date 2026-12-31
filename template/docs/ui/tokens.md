# Tokens

Every color, the radius and the gap are CSS variables in one file, `app/client/tokens.css`. To give {{NAME}} its color, change `--accent` and `--button` there, and the default of `appearance.accent` in `app/client/settings/schema.ts`. The main ones:

```css
:root {
  --radius: 8px; /* the only corner radius: cards, tabs, buttons, menus, rows */
  --gap: 6px;    /* between cards, and from them to the window's edge */
  --accent: #8457d9;
  --button: #6b41bd; /* the accent, dark enough for white text */
  --font-ui: -apple-system, BlinkMacSystemFont, "Inter", sans-serif;
  --font-code: Monaco, "DejaVu Sans Mono", "JetBrains Mono", monospace;
}

:root, [data-theme="darcula"] {
  color-scheme: dark;
  --window: #1e1f22;
  --island: #2b2b2b;
  --input: #1e1f22;
  --raised: #393b40;
  --border: #4a4d54;
  --hover: #ffffff0d;
  --text: #bcbec4;
  --text-strong: #dfe1e5;
  --text-dim: #a1a5ac;
  --error: #f75464;
}

/* Only what differs from Darcula. */
[data-theme="dark"] {
  --window: #131416;
  --island: #1e1f22;
  --input: #131416;
  --raised: #2b2d30;
  --border: #393b40;
}

[data-theme="light"] {
  color-scheme: light;
  --window: #dfe1e5;
  --island: #ffffff;
  --input: #ffffff;
  --raised: #ebecf0;
  --border: #d3d5db;
  --hover: #0000000f;
  --text: #27282e;
  --text-strong: #000000;
  --text-dim: #5f6370;
  --error: #c4283a;
}
```

## What each one is for

| Token | Use |
| --- | --- |
| `--window` | Behind everything, and the title bar |
| `--island` | Cards |
| `--input` | Fields |
| `--raised` | What sits on a card: chips, hovered tabs |
| `--border` | Lines of fields and buttons. Cards have none |
| `--text-strong` | Titles and chosen items |
| `--text-dim` | Secondary text, at least 4.5:1 on a card |

## Accents in use

| App | Accent |
| --- | --- |
| Brisa | Blue, `#3574f0` |
| Tierra | Green, `#3a9d5d` (button `#2a7a48`) |

{{NAME}} starts with violet, `#8457d9`. Give it a color that no other app has. On a light accent, such as amber, buttons have dark text.

## Rules

- The theme is a `data-theme` on `<html>`. The same selectors color the samples in Settings.
- Make a shade with `color-mix` from a token, not with a new color.
- Check a new color in all three themes.

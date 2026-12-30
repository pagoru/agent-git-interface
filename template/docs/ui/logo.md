# Logo

Every app has a mark drawn with one continuous line, so that they look like a family.

| App | The line |
| --- | --- |
| Brisa | A breeze that blows in as a wave and curls back |
| Tierra | Printed layers stacked into a mound of earth |

## Rules

- A 24 by 24 grid, a stroke of 2 with round ends and joins, never filled.
- One color: the app's accent.
- Keep it square, and do not stretch or rotate it.
- On a busy background, or one of its own color, use white or near black.
- It must read at 16 px.

## Files

| File in `assets/logo/` | Use |
| --- | --- |
| `{{SLUG}}.svg` | The source. Takes the color of the text (`currentColor`) |
| `icon.svg` | The app icon. `npm run icons` makes `app/core/icons/` from it |

{{NAME}} starts with a placeholder. To change it, put the new line in both files and in `app/client/icons.tsx`.

In the app, the mark is an inline `<svg>` at the left of the title bar and on the start screen. Its CSS must give it a size: WebKit otherwise draws it 0 by 0.

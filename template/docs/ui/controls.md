# Controls

What every card, dialog and menu shares. Colors come from [tokens](tokens.md).

## Text

- 13 px interface text in `--font-ui`. Code, commands and paths in messages use `--font-code`.
- Secondary text is `--text-dim`. Do not fade it further with `opacity`: that is for what is disabled.
- Panel names are in Title Case everywhere, also as pages of Settings.
- Percentages have no space: 75%.
- Text is not selectable, except in editors, output and messages.

## Buttons

| Kind | Look |
| --- | --- |
| Main | `--button`, one per card or dialog |
| Normal | `--input` with a `--border` line |
| Icon | No line until hovered. Always a tooltip with its name and key, and an `aria-label` |
| Deletes something | Red, `--error` |
| Chosen | Accent mixed into the card, `aria-pressed="true"` |

- The pointer is an arrow. Places that take text show the I-beam.
- A button says what happens: **Create project**, not **OK**.
- A button that cannot be used yet is disabled at 50%, and its tooltip says why.

## Forms

- Fields and lists of one form have one height, 28 px.
- Labels are above their field. A checkbox stays on the line of its label.
- Checkboxes, radio buttons and `select` are drawn by the app, once for all cards. The system's own are bright white on dark themes in Linux. Do not style them in a card.
- What a field expects goes in a line below it, not only in the placeholder.
- Errors show beside the field, and what was typed stays.

## Lists and trees

- Rows are full width with `--radius`. Hover uses `--hover`, the chosen one the accent.
- Arrow keys move, Enter opens, and typing searches.
- Lists are alphabetical by the name on screen. Scales (Off, Slow, Fast) and dates keep their own order.
- An empty list says what goes there, with the button that adds the first one.

## Icons

Line icons on a 24 by 24 grid, one color, with round ends, taken from the color of the text. Keep them in one file and never copy those of another product.

## Accessibility

- Everything works with the keyboard, and the focus is visible.
- Color is never the only sign: add an icon, a word or a shape.
- Text is at least 4.5:1 in every theme.

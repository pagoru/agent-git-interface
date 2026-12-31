# Settings

Preferences of the person, for every project. Cmd+, or the gear at the right end of the title bar opens them.

## The dialog

- [Glass](glass.md), with pages in a sidebar, a search box that stays in place, and Esc to close.
- Changes apply at once. There is no Save button, and each option can be reset.
- 16 px between groups. The sidebar scrolls when its pages do not fit.
- Pages, and options in them, are alphabetical by the name on screen. It opens on Appearance.
- **See on app** moves the dialog to the side, without the shade, to try the look on the app behind it.
- What belongs to a project, if the app has them, is apart under **This project**.

## The file

`~/.config/{{SLUG}}/settings.json` (`$XDG_CONFIG_HOME` if set, `%APPDATA%` on Windows).

- Keys have the name of their page first: `appearance.theme`.
- The dialog writes only what differs from the default, and edits by hand apply when saved.
- A mistake is reported with its line. The last good settings stay in use, and the file is never overwritten.
- `settings.local.json` beside it holds what counts for this computer only, and wins. `{{ENV}}_SETTINGS` names another folder, for development.

## Appearance

| Key | Values (default first) |
| --- | --- |
| `appearance.theme` | `darcula`, `dark`, `light` |
| `appearance.cornerRadius` | `8` (0 to 14 px) |
| `appearance.accent` | The app's color, or `#rrggbb`. Also colors the glow |
| `appearance.glow` | `true` |
| `appearance.glowStrength` | `55` (0 to 100%) |
| `appearance.panelOpacity` | `62` (20 to 100%) |
| `appearance.panelBlur` | `18` (0 to 40 px) |

They only change [tokens](tokens.md), so no component knows about them. The other page is [Updates](updates.md).

## Adding one

`app/client/settings/schema.ts` lists every option with its type, default, page and text. The dialog, the validation and the search follow from it. Read it with `useSettings().used["key"]`. Before adding an option, look for a default that suits everyone.

# Menus, dialogs and keys

## Right-click menus

The app has its own. The web view's menu (with Reload) is off, except in text boxes and selected text, which keep it for Cut, Copy and Paste.

- Everything in a list or a view has one: a file, a part, a tab, a row.
- Order: open and edit, rename, copy, show or hide, then what deletes, last and red.
- Keys sit at the right edge, passed as a `hint` and never written in the label.
- An item that asks for more ends in `…`.
- One component draws every menu, one at a time. It stays inside the window.
- Where a right drag does something else, the menu opens only if the pointer did not move.

## Dialogs

- They are for a question or a form. Whatever is used beside the work is a card.
- Esc, a press outside or the × closes. What was not saved is dropped, so a long form asks first.
- The main button is at the right and answers to Enter.
- A question names the thing and the result: "Delete `notes.md`? It goes to the Trash." The button repeats the verb.
- Prefer undo to a question. Ask only when it cannot be undone.
- They are [glass](glass.md), over one light shade.
- Never use the system's `alert`, `confirm` or `prompt`.

## Popups

- Hover cards open after a short wait and stay while the pointer is on them.
- Center them with auto margins, not `translateX(-50%)`, which WebKitGTK draws blurry.

## Search everywhere

Shift twice, or the magnifier in the title bar, finds things of the project, actions and settings in one box. Every action of the app is in it, also those whose button is hidden.

## Keys

| Keys | Action |
| --- | --- |
| Cmd+, | Settings |
| Shift, Shift | Search everywhere |
| Cmd+Shift+A | Search actions |
| Cmd+Shift+F12 | Maximize or restore the card |
| Cmd+Shift+M | Minimize or restore the card |
| Cmd+W | Close the tab |
| Cmd+Z / Cmd+Shift+Z | Undo, redo |

- Write macOS names in the docs. The app shows those of the running system: on Linux and Windows Cmd is Ctrl and Option is Alt. One helper makes the labels.
- Keep the keys that people know from similar programs.
- Keys can be changed in Settings.

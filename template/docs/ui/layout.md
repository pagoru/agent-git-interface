# Layout

A title bar, and below it cards that fill the window. No fixed side panels, no status bar.

## Title bar

40 px high. It replaces the system's. Empty space drags the window, and a double-click zooms it.

| Place | Holds |
| --- | --- |
| Left | Logo, project (badge and name), branch or version |
| Middle | Saved views, or the parts of the app |
| Right | The main action, search, Settings gear (always last) |

- Lists of the title bar open below their button and filter while typing.
- The window's own buttons are where the system has them: see [window.md](window.md).

## Cards

- A card is any panel: `--island`, `--radius`, no border, `--gap` to its neighbors.
- Drag its header to move it, or the gap to resize. The others adjust, so there is never an empty hole.
- Drop a card on another to stack them as tabs. Drag a tab out to split.
- Maximize shows one card alone, minimize leaves only its tab bar. Both undo with the same key.
- The card with the focus has a soft gray border all around.
- The open tab is always whole in its bar, with its close button.

## Work area that fills the window

An app with one big view, such as a 3D model or a video, lets it fill the window. Bars and panels then float over it on [glass](glass.md), and the panel on the right shows only while something is picked.

## Rail

A column of icon buttons beside the cards, at the right by default. Each opens a card or brings it to the front, and has a mark while it is open. Hover shows the name and the key. Icons can be hidden and put in another order. Background work sits at the bottom: see [tasks.md](tasks.md).

## What is remembered

- The window's size and place.
- Per project: open cards, tabs, sizes, scroll and cursor. Reopening shows it all as it was.
- **Views** are layouts saved under a name and an icon. A view keeps kinds of cards and sizes, not file names, so it works in any project.
- Sizes are kept as shares of the window.

A card that a view has no place for is hidden, not closed, so it comes back with its data and scroll.

## The window never scrolls

`body`, the root and the app use `overflow: clip`. With `hidden`, the web view still scrolls them to show a field that takes the focus, and the whole window moves up. Only boxes inside a card scroll.

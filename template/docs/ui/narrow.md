# Narrow cards and windows

Any card can be made narrow, so nothing in one may depend on its width.

- Look at a card at 260 px, and at the window at 640 px wide.
- Text on one line ends in an ellipsis. In a flex row that takes `min-width: 0`, `overflow: hidden` and `text-overflow: ellipsis` on an element: bare text beside others is cut instead.
- What gives way first: paths, then names. Counts and buttons stay in view.
- A row of controls wraps, with the field on a line of its own.
- Controls that belong together wrap together. A checkbox stays on the line of its label.
- What another part of the window already says hides first.
- Use container queries. The window's width says nothing about a card's.

```css
.my-card { container-type: inline-size; }

@container (max-width: 330px) {
  .my-card .branch { display: none; }
}
```

# Background work and feedback

Whatever takes longer than a moment runs in the background, and the window stays usable.

## Where it shows

A **Background Tasks** button at the bottom of the [rail](layout.md#rail), with a ring around it:

| State | Ring |
| --- | --- |
| Running | An accent arc over a faint track. It starts after 400 ms, so quick jobs never show |
| Done | Closes into a full ring, then fades in 1.2 s |
| Failed | Closes in red, and stays until the list is opened |

Nothing pops up on its own. A click opens the list; another click, Esc or a press outside closes it.

## The list

- Running first, then finished: failures on top, the newest first.
- A task with a known size shows a bar and "X of N". The others show a spinner.
- Failed rows have **Retry** and **Dismiss**. Running ones have a stop button if they can be stopped.
- A job that repeats by itself leaves no row when it works, only when it fails.
- The same job failing again replaces its row.

Where there is no rail, such as the start screen, toasts at the bottom right show the same: at most 3, failures first, and a failed one stays until dismissed.

## One registry

Every job reports to one place, and the button, the list and the toasts read from it.

```ts
const task = startTask("Exporting", { detail, key, retry, cancel });
task.update({ done, total });
task.done(); // or task.fail(error)
```

## Messages

- Say what happened and what to do next, in that order.
- Give the real error, and let it be copied.
- A finished action needs no message if its result is on screen.
- Things that go wrong while working show in place: beside the field, in the card, or in the title bar.

## Spinners

- One look for all, small, beside the name of what is busy.
- A list keeps showing its last data while it loads. An empty card with a spinner is only for the first time.

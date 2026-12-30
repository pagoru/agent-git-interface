export const MAC = navigator.userAgent.includes("Mac");

/** Writes a shortcut for this system: "Ctrl+Shift+Z" is ⇧⌘Z on macOS. */
export const keys = (text: string) => (MAC ? text.replace("Ctrl+Shift+", "⇧⌘").replace("Ctrl+", "⌘") : text);

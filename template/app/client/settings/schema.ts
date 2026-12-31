/** Every setting, in one place. The dialog, the search and the defaults come from this list. */
export const pages = [
  { id: "appearance", label: "Appearance" },
  { id: "update", label: "Updates" },
] as const;
export type Page = (typeof pages)[number]["id"];

type Base = { label: string; description: string };
export type Definition =
  | (Base & { type: "boolean"; default: boolean })
  | (Base & { type: "number"; default: number; min: number; max: number; unit: string })
  /** `#rrggbb` */
  | (Base & { type: "color"; default: string })
  | (Base & { type: "theme" | "choice"; default: string; options: Record<string, string> });

/** The first word of a key is its page. Alphabetical by label, except the theme, which goes first. */
export const settings = {
  "appearance.theme": {
    type: "theme", label: "Theme", default: "darcula", description: "Colors of the whole window.",
    options: { darcula: "Darcula", dark: "Dark", light: "Light" },
  },
  "appearance.accent": { type: "color", label: "Accent color", default: "#8457d9", description: "Buttons, focus, selection and the glow." },
  "appearance.cornerRadius": {
    type: "number", label: "Corner radius", default: 8, min: 0, max: 14, unit: "px",
    description: "Roundness of the window, cards, buttons and menus.",
  },
  "appearance.glow": { type: "boolean", label: "Glow", default: true, description: "Soft colors behind the cards and on the window's border." },
  "appearance.glowStrength": { type: "number", label: "Glow strength", default: 55, min: 0, max: 100, unit: "%", description: "How strong the glow is." },
  "appearance.panelBlur": { type: "number", label: "Panel blur", default: 18, min: 0, max: 40, unit: "px", description: "Blur behind dialogs." },
  "appearance.panelOpacity": { type: "number", label: "Panel opacity", default: 62, min: 20, max: 100, unit: "%", description: "Lower shows more of what is behind dialogs." },
  "update.channel": {
    type: "choice", label: "Channel", default: "stable", options: { stable: "Stable", canary: "Canary" },
    description: "Stable gets releases. Canary gets every change.",
  },
  "update.auto": {
    type: "boolean", label: "Update automatically", default: true,
    description: "Gets a newer version in the background when the app opens. You restart when you like.",
  },
} satisfies Record<string, Definition>;

export type Key = keyof typeof settings;
export type Value = string | number | boolean;
type ValueOf<T> = T extends { type: "boolean" } ? boolean : T extends { type: "number" } ? number : string;
export type Values = { [K in Key]: ValueOf<(typeof settings)[K]> };

export const keys = Object.keys(settings) as Key[];
export const definition = (key: Key): Definition => settings[key];

/** A value from the file, which anyone can edit, or the default when it does not fit. */
export function checked(key: Key, value: unknown): Value {
  const it = definition(key);
  switch (it.type) {
    case "boolean": return typeof value === "boolean" ? value : it.default;
    case "number": return typeof value === "number" ? Math.min(it.max, Math.max(it.min, value)) : it.default;
    case "color": return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : it.default;
    case "theme": case "choice": return typeof value === "string" && Object.hasOwn(it.options, value) ? value : it.default;
  }
}

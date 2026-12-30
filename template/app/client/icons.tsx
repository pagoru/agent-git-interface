/** 16 x 16, one line, in the color of the text. */
const glyph = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

export const icons = {
  minimize: glyph("M3.5 8h9"),
  maximize: glyph("M4 4h8v8H4z"),
  close: glyph("M4 4l8 8M12 4l-8 8"),
  search: glyph("M7 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM10.3 10.3L13.5 13.5"),
  settings: glyph("M2.5 4.5h5M11 4.5h2.5M9.2 2.8a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM2.5 11.5H5M8.5 11.5h5M6.8 9.8a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Z"),
};

/** The same line as assets/logo. See docs/ui/logo.md. */
export const logo = (
  <svg className="logo" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="{{NAME}}">
    <path d="M4 19V9a4 4 0 0 1 8 0v6a4 4 0 0 0 8 0V5" />
  </svg>
);

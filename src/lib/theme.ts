export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "ohmsetu:theme";

/** Browser-chrome colours for each theme (meta theme-color). */
export const THEME_COLORS: Record<Theme, string> = { dark: "#050a18", light: "#f5f8ff" };

/**
 * Runs before first paint (inlined in <head>) so the page never flashes the
 * wrong theme. A saved choice wins; otherwise we follow the OS preference,
 * falling back to OHMSETU's signature dark look.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="dark";}})();`;

export function readTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

const listeners = new Set<() => void>();

export function subscribeTheme(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // storage unavailable (private mode): the choice still applies for this visit
  }
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", THEME_COLORS[theme]));
  listeners.forEach((l) => l());
}

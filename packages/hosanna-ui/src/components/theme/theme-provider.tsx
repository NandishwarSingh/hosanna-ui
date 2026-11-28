"use client";

import * as React from "react";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";

export type Theme = "light" | "dark" | "system";
export type Density = "compact" | "default" | "comfortable";

/**
 * The product's accent hue.
 *
 * Accent is orthogonal to theme: each one ships a dark and a light palette, so
 * switching hue never means re-picking a theme. `blue` is the default and is
 * defined by the theme partials themselves rather than by an accent rule.
 */
export type Accent = "blue" | "violet" | "teal" | "green" | "amber" | "rose";

export const ACCENTS: readonly Accent[] = [
  "blue",
  "violet",
  "teal",
  "green",
  "amber",
  "rose",
];

interface ThemeContextValue {
  theme: Theme;
  /** What `system` actually resolved to. Never "system". */
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
  density: Density;
  setDensity: (density: Density) => void;
  accent: Accent;
  setAccent: (accent: Accent) => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  defaultDensity?: Density;
  defaultAccent?: Accent;
  /** localStorage key. Set to `null` to disable persistence. */
  storageKey?: string | null;
  /** Element the attributes are written to. Defaults to <html>. */
  target?: () => HTMLElement;
}

function systemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

/**
 * Owns the `data-theme` and `data-density` attributes.
 *
 * These are written to `<html>` rather than kept in React state alone, because
 * the token layer is plain CSS keyed on those attributes — portalled overlays
 * live outside the React tree but inside `<html>`, so an attribute is the only
 * placement that reaches all of them.
 *
 * Pair with `<ThemeScript>` in your document head to avoid a flash on load.
 */
export function ThemeProvider({
  children,
  defaultTheme = "system",
  defaultDensity = "default",
  defaultAccent = "blue",
  storageKey = "hosanna-theme",
  target,
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme);
  const [density, setDensityState] = React.useState<Density>(defaultDensity);
  const [accent, setAccentState] = React.useState<Accent>(defaultAccent);
  const [resolvedTheme, setResolvedTheme] = React.useState<"light" | "dark">(
    defaultTheme === "system" ? "dark" : defaultTheme,
  );

  // Read persisted values after mount, never during render: the server has no
  // localStorage, so branching on it during the first render guarantees a
  // hydration mismatch.
  React.useEffect(() => {
    if (!storageKey) return;
    try {
      const storedTheme = localStorage.getItem(storageKey) as Theme | null;
      const storedDensity = localStorage.getItem(
        `${storageKey}-density`,
      ) as Density | null;
      const storedAccent = localStorage.getItem(
        `${storageKey}-accent`,
      ) as Accent | null;
      if (storedTheme) setThemeState(storedTheme);
      if (storedDensity) setDensityState(storedDensity);
      if (storedAccent) setAccentState(storedAccent);
    } catch {
      // Private browsing and blocked-storage settings both throw here. The
      // in-memory default is a perfectly good fallback.
    }
  }, [storageKey]);

  useIsomorphicLayoutEffect(() => {
    const element = target?.() ?? document.documentElement;
    const resolved = theme === "system" ? systemTheme() : theme;

    element.setAttribute("data-theme", resolved);
    element.setAttribute("data-density", density);
    element.setAttribute("data-accent", accent);
    setResolvedTheme(resolved);
  }, [theme, density, accent, target]);

  // Follow the OS while the user has not pinned a preference.
  React.useEffect(() => {
    if (theme !== "system") return;

    const query = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => {
      const resolved = systemTheme();
      (target?.() ?? document.documentElement).setAttribute("data-theme", resolved);
      setResolvedTheme(resolved);
    };

    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [theme, target]);

  const setTheme = React.useCallback(
    (next: Theme) => {
      setThemeState(next);
      if (!storageKey) return;
      try {
        localStorage.setItem(storageKey, next);
      } catch {
        // Persistence is best-effort; the choice still applies this session.
      }
    },
    [storageKey],
  );

  const setDensity = React.useCallback(
    (next: Density) => {
      setDensityState(next);
      if (!storageKey) return;
      try {
        localStorage.setItem(`${storageKey}-density`, next);
      } catch {
        // As above.
      }
    },
    [storageKey],
  );

  const setAccent = React.useCallback(
    (next: Accent) => {
      setAccentState(next);
      if (!storageKey) return;
      try {
        localStorage.setItem(`${storageKey}-accent`, next);
      } catch {
        // As above.
      }
    },
    [storageKey],
  );

  const context = React.useMemo<ThemeContextValue>(
    () => ({ theme, resolvedTheme, setTheme, density, setDensity, accent, setAccent }),
    [theme, resolvedTheme, setTheme, density, setDensity, accent, setAccent],
  );

  return <ThemeContext.Provider value={context}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme() requires a <ThemeProvider> ancestor.");
  }
  return context;
}

export interface ThemeScriptProps {
  defaultTheme?: Theme;
  defaultAccent?: Accent;
  storageKey?: string;
}

/**
 * A blocking inline script that sets the theme before first paint.
 *
 * Without it the page renders with the default theme, then React's first
 * effect corrects it — a visible flash of the wrong colours on every load.
 * Nothing in React can fix this, because React runs after the browser has
 * already painted. Render it inside `<head>`.
 */
export function ThemeScript({
  defaultTheme = "system",
  defaultAccent = "blue",
  storageKey = "hosanna-theme",
}: ThemeScriptProps) {
  // Wrapped in try/catch: if storage access throws, the page must still render
  // rather than dying on a blocking script.
  const script = `
(function(){try{
  var t = localStorage.getItem(${JSON.stringify(storageKey)}) || ${JSON.stringify(defaultTheme)};
  var d = localStorage.getItem(${JSON.stringify(`${storageKey}-density`)}) || "default";
  var a = localStorage.getItem(${JSON.stringify(`${storageKey}-accent`)}) || ${JSON.stringify(defaultAccent)};
  if (t === "system") {
    t = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  document.documentElement.setAttribute("data-theme", t);
  document.documentElement.setAttribute("data-density", d);
  document.documentElement.setAttribute("data-accent", a);
}catch(e){}})();`.trim();

  return <script dangerouslySetInnerHTML={{ __html: script }} suppressHydrationWarning />;
}

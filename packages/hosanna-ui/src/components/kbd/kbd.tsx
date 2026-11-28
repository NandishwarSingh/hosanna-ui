"use client";

import * as React from "react";
import { cx } from "../../lib/cx";

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  /**
   * Shortcut written with `mod` for the platform's primary modifier, e.g.
   * "mod+k". Rendered as ⌘K on Apple platforms and Ctrl+K elsewhere.
   */
  keys?: string;
  size?: "sm" | "md";
}

const SYMBOLS: Record<string, { mac: string; other: string }> = {
  mod: { mac: "⌘", other: "Ctrl" },
  cmd: { mac: "⌘", other: "Ctrl" },
  meta: { mac: "⌘", other: "Win" },
  ctrl: { mac: "⌃", other: "Ctrl" },
  alt: { mac: "⌥", other: "Alt" },
  option: { mac: "⌥", other: "Alt" },
  shift: { mac: "⇧", other: "Shift" },
  enter: { mac: "↵", other: "Enter" },
  backspace: { mac: "⌫", other: "Backspace" },
  escape: { mac: "esc", other: "Esc" },
  esc: { mac: "esc", other: "Esc" },
  tab: { mac: "⇥", other: "Tab" },
  space: { mac: "␣", other: "Space" },
  up: { mac: "↑", other: "↑" },
  down: { mac: "↓", other: "↓" },
  left: { mac: "←", other: "←" },
  right: { mac: "→", other: "→" },
};

function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
}

/**
 * Renders a keyboard shortcut.
 *
 * Platform detection runs in an effect rather than during render: the server
 * has no way to know the client's platform, and branching on it during the
 * first render would produce a hydration mismatch. The non-Apple spelling is
 * rendered first and swapped after mount.
 */
export const Kbd = React.forwardRef<HTMLElement, KbdProps>(function Kbd(
  { keys, size = "md", className, children, ...props },
  ref,
) {
  const [isApple, setIsApple] = React.useState(false);
  React.useEffect(() => setIsApple(isApplePlatform()), []);

  if (!keys) {
    return (
      <kbd ref={ref} className={cx("hos-kbd", className)} data-size={size} {...props}>
        {children}
      </kbd>
    );
  }

  const parts = keys.split("+").map((part) => part.trim().toLowerCase());
  const rendered = parts.map((part) => {
    const symbol = SYMBOLS[part];
    if (symbol) return isApple ? symbol.mac : symbol.other;
    return part.length === 1 ? part.toUpperCase() : part;
  });

  return (
    <span
      ref={ref as React.Ref<HTMLSpanElement>}
      className={cx("hos-kbd-group", className)}
      data-size={size}
      // The visual form is symbols; the label spells it out so a screen reader
      // says "Command K" rather than trying to pronounce ⌘.
      aria-label={parts.join(" plus ")}
      {...props}
    >
      {rendered.map((key, index) => (
        <kbd key={index} className="hos-kbd" data-size={size} aria-hidden="true">
          {key}
        </kbd>
      ))}
    </span>
  );
});

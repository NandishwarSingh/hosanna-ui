"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ACCENTS, Select, SelectItem, Tooltip, useTheme } from "hosanna-ui";

const NAV = [
  {
    title: "Getting started",
    links: [
      { href: "/", label: "Overview" },
      { href: "/foundations", label: "Foundations" },
    ],
  },
  {
    title: "Components",
    links: [
      { href: "/components/forms", label: "Forms" },
      { href: "/components/layout", label: "Layout" },
      { href: "/components/data", label: "Data & states" },
      { href: "/components/overlays", label: "Overlays" },
      { href: "/components/gradient", label: "Gradient" },
    ],
  },
  {
    title: "Testing",
    links: [{ href: "/lab", label: "Interaction lab" }],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="docs__sidebar">
      <div className="docs__brand">
        <span className="docs__brand-name">hosanna&nbsp;ui</span>
        <span className="docs__brand-version">0.1.0</span>
      </div>

      <nav aria-label="Documentation">
        {NAV.map((group) => (
          <div className="docs__nav-group" key={group.title}>
            <p className="docs__nav-title">{group.title}</p>
            {group.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="docs__nav-link"
                data-active={pathname === link.href ? "" : undefined}
                aria-current={pathname === link.href ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}

/**
 * Theme and density controls.
 *
 * These are here to be used, not decorative: every example on the site is
 * rendered from the same tokens, so flipping either control is the fastest way
 * to check that a component actually holds up in both themes and all three
 * densities.
 */
export function ThemeControls() {
  const { theme, setTheme, density, setDensity, accent, setAccent } = useTheme();

  return (
    <div className="docs__topbar">
      {/* Swatches rather than a Select: the thing being chosen is a colour, so
       * showing the colour is the whole point. */}
      <div className="docs__accents" role="radiogroup" aria-label="Accent colour">
        {ACCENTS.map((option) => (
          <Tooltip key={option} content={option}>
            <button
              type="button"
              role="radio"
              aria-checked={accent === option}
              aria-label={option}
              className="docs__accent"
              data-accent={option}
              data-selected={accent === option || undefined}
              onClick={() => setAccent(option)}
            />
          </Tooltip>
        ))}
      </div>

      <Select
        size="sm"
        value={density}
        onValueChange={(value) => setDensity(value as typeof density)}
        aria-label="Density"
      >
        <SelectItem value="compact">Compact</SelectItem>
        <SelectItem value="default">Default</SelectItem>
        <SelectItem value="comfortable">Comfortable</SelectItem>
      </Select>

      <Select
        size="sm"
        value={theme}
        onValueChange={(value) => setTheme(value as typeof theme)}
        aria-label="Theme"
      >
        <SelectItem value="dark">Dark</SelectItem>
        <SelectItem value="light">Light</SelectItem>
        <SelectItem value="system">System</SelectItem>
      </Select>
    </div>
  );
}

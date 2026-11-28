"use client";

import * as React from "react";
import { cx } from "../../lib/cx";

export interface BreadcrumbItem {
  label: React.ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  items: BreadcrumbItem[];
  /**
   * Collapse the middle of a long trail behind an ellipsis, keeping the first
   * crumb and this many trailing ones. `0` disables collapsing.
   */
  maxVisible?: number;
  separator?: React.ReactNode;
}

/**
 * Hierarchical trail to the current page.
 *
 * The last item is rendered as text with `aria-current="page"` rather than a
 * link — linking to the page you are already on is a dead control.
 */
export const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  function Breadcrumb(
    { items, maxVisible = 4, separator, className, ...props },
    ref,
  ) {
    const [expanded, setExpanded] = React.useState(false);

    const collapsed =
      maxVisible > 0 && items.length > maxVisible && !expanded;

    // Keep the root for orientation and the tail for context; the middle is
    // what the user is least likely to need.
    const visible = collapsed
      ? [items[0]!, ...items.slice(items.length - (maxVisible - 1))]
      : items;
    const hiddenCount = items.length - visible.length;

    return (
      <nav
        ref={ref}
        aria-label="Breadcrumb"
        className={cx("hos-breadcrumb", className)}
        {...props}
      >
        <ol className="hos-breadcrumb__list">
          {visible.map((item, index) => {
            const isLast = index === visible.length - 1;
            const showEllipsis = collapsed && index === 0;

            return (
              <React.Fragment key={index}>
                <li className="hos-breadcrumb__item">
                  {isLast ? (
                    <span className="hos-breadcrumb__current" aria-current="page">
                      {item.label}
                    </span>
                  ) : item.href ? (
                    <a className="hos-breadcrumb__link" href={item.href}>
                      {item.label}
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="hos-breadcrumb__link"
                      onClick={item.onClick}
                    >
                      {item.label}
                    </button>
                  )}
                </li>

                {showEllipsis && (
                  <>
                    <li aria-hidden="true" className="hos-breadcrumb__separator">
                      {separator ?? <SlashIcon />}
                    </li>
                    <li className="hos-breadcrumb__item">
                      <button
                        type="button"
                        className="hos-breadcrumb__expand"
                        onClick={() => setExpanded(true)}
                        aria-label={`Show ${hiddenCount} hidden ${
                          hiddenCount === 1 ? "level" : "levels"
                        }`}
                      >
                        …
                      </button>
                    </li>
                  </>
                )}

                {!isLast && (
                  <li aria-hidden="true" className="hos-breadcrumb__separator">
                    {separator ?? <SlashIcon />}
                  </li>
                )}
              </React.Fragment>
            );
          })}
        </ol>
      </nav>
    );
  },
);

function SlashIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M6 13L10 3" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}

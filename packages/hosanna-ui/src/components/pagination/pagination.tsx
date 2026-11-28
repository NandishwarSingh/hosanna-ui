"use client";

import * as React from "react";
import { cx } from "../../lib/cx";

export interface PaginationProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** How many pages to show either side of the current one. */
  siblingCount?: number;
  /** Hide the numbered buttons, leaving only prev/next and a count. */
  compact?: boolean;
  disabled?: boolean;
}

const ELLIPSIS = "ellipsis" as const;
type PageItem = number | typeof ELLIPSIS;

/**
 * Builds the page list with collapsed runs.
 *
 * Always keeps the first and last page (so the ends stay reachable in one
 * click) plus a window around the current page. An ellipsis is only inserted
 * when it actually replaces more than one page — collapsing a single page
 * behind "…" costs a click and saves nothing.
 */
function buildPages(page: number, pageCount: number, siblingCount: number): PageItem[] {
  const start = Math.max(2, page - siblingCount);
  const end = Math.min(pageCount - 1, page + siblingCount);

  const items: PageItem[] = [1];

  if (start > 2) items.push(start === 3 ? 2 : ELLIPSIS);

  for (let i = start; i <= end; i++) items.push(i);

  if (end < pageCount - 1) {
    items.push(end === pageCount - 2 ? pageCount - 1 : ELLIPSIS);
  }

  if (pageCount > 1) items.push(pageCount);

  return items;
}

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  function Pagination(
    {
      page,
      pageCount,
      onPageChange,
      siblingCount = 1,
      compact = false,
      disabled = false,
      className,
      ...props
    },
    ref,
  ) {
    const clamped = Math.min(Math.max(page, 1), Math.max(pageCount, 1));
    const items = React.useMemo(
      () => buildPages(clamped, pageCount, siblingCount),
      [clamped, pageCount, siblingCount],
    );

    const go = (next: number) => {
      if (disabled) return;
      const target = Math.min(Math.max(next, 1), pageCount);
      if (target !== clamped) onPageChange(target);
    };

    if (pageCount <= 1) return null;

    return (
      <nav
        ref={ref}
        aria-label="Pagination"
        className={cx("hos-pagination", className)}
        data-disabled={disabled || undefined}
        {...props}
      >
        <button
          type="button"
          className="hos-pagination__arrow"
          onClick={() => go(clamped - 1)}
          disabled={disabled || clamped <= 1}
          aria-label="Previous page"
        >
          <ChevronIcon direction="left" />
        </button>

        {compact ? (
          <span className="hos-pagination__summary" aria-live="polite">
            Page {clamped} of {pageCount}
          </span>
        ) : (
          <ul className="hos-pagination__list">
            {items.map((item, index) =>
              item === ELLIPSIS ? (
                <li key={`gap-${index}`} className="hos-pagination__ellipsis" aria-hidden="true">
                  …
                </li>
              ) : (
                <li key={item}>
                  <button
                    type="button"
                    className="hos-pagination__page"
                    onClick={() => go(item)}
                    disabled={disabled}
                    data-current={item === clamped || undefined}
                    // aria-current is what tells a screen reader which page it
                    // is on; the visual highlight alone conveys nothing.
                    aria-current={item === clamped ? "page" : undefined}
                    aria-label={`Page ${item}`}
                  >
                    {item}
                  </button>
                </li>
              ),
            )}
          </ul>
        )}

        <button
          type="button"
          className="hos-pagination__arrow"
          onClick={() => go(clamped + 1)}
          disabled={disabled || clamped >= pageCount}
          aria-label="Next page"
        >
          <ChevronIcon direction="right" />
        </button>
      </nav>
    );
  },
);

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d={direction === "left" ? "M10 3L5.5 8l4.5 5" : "M6 3l4.5 5L6 13"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

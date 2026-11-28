"use client";

import * as React from "react";
import { cx } from "../../lib/cx";

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  /** Keeps the header visible while the body scrolls. Requires a bounded height. */
  stickyHeader?: boolean;
  /** Alternate row backgrounds. Off by default — borders usually read better. */
  zebra?: boolean;
  /** Overrides the ambient density for this table only. */
  density?: "compact" | "default" | "comfortable";
  /** Accessible name. Required unless an aria-labelledby is supplied. */
  "aria-label"?: string;
  /** Container className — the scroll wrapper, not the <table>. */
  wrapperClassName?: string;
}

/**
 * Data table.
 *
 * The table is always wrapped in its own horizontally scrollable region, which
 * is the only reliable way to keep a wide table from forcing the whole page to
 * scroll sideways. The wrapper is focusable and labelled so keyboard users can
 * actually reach that scroll area — a scrollable region with no tab stop is
 * unusable without a mouse.
 */
export const Table = React.forwardRef<HTMLTableElement, TableProps>(
  function Table(
    { stickyHeader, zebra, density, className, wrapperClassName, children, ...props },
    ref,
  ) {
    return (
      <div
        className={cx("hos-table__wrapper", wrapperClassName)}
        data-sticky-header={stickyHeader || undefined}
        data-density={density}
        tabIndex={0}
        role="region"
        aria-label={props["aria-label"]}
      >
        <table
          ref={ref}
          className={cx("hos-table", className)}
          data-zebra={zebra || undefined}
          {...props}
        >
          {children}
        </table>
      </div>
    );
  },
);

export const TableHead = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(function TableHead({ className, ...props }, ref) {
  return <thead ref={ref} className={cx("hos-table__head", className)} {...props} />;
});

export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(function TableBody({ className, ...props }, ref) {
  return <tbody ref={ref} className={cx("hos-table__body", className)} {...props} />;
});

export const TableFoot = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(function TableFoot({ className, ...props }, ref) {
  return <tfoot ref={ref} className={cx("hos-table__foot", className)} {...props} />;
});

export interface TableRowProps
  extends React.HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean;
  /** Adds hover styling. Only set it when the row really does something. */
  interactive?: boolean;
}

export const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
  function TableRow({ selected, interactive, className, ...props }, ref) {
    return (
      <tr
        ref={ref}
        className={cx("hos-table__row", className)}
        data-selected={selected || undefined}
        data-interactive={interactive || undefined}
        aria-selected={selected}
        {...props}
      />
    );
  },
);

export type SortDirection = "asc" | "desc" | null;

// `align` shadows the deprecated HTML presentational attribute, which only
// accepts physical values (left/right). Ours is logical — start/end flip
// correctly under RTL, which left/right cannot.
export interface TableHeaderCellProps
  extends Omit<React.ThHTMLAttributes<HTMLTableCellElement>, "align"> {
  align?: "start" | "center" | "end";
  /** Right-align and use tabular figures. */
  numeric?: boolean;
  sortable?: boolean;
  /** Current sort for this column. `null` means unsorted. */
  sortDirection?: SortDirection;
  onSort?: () => void;
  /** Stop the column shrinking below this. */
  width?: number | string;
}

export const TableHeaderCell = React.forwardRef<
  HTMLTableCellElement,
  TableHeaderCellProps
>(function TableHeaderCell(
  {
    align,
    numeric,
    sortable,
    sortDirection = null,
    onSort,
    width,
    className,
    children,
    style,
    ...props
  },
  ref,
) {
  const resolvedAlign = align ?? (numeric ? "end" : "start");

  return (
    <th
      ref={ref}
      scope="col"
      className={cx("hos-table__header-cell", className)}
      data-align={resolvedAlign}
      data-numeric={numeric || undefined}
      data-sortable={sortable || undefined}
      // aria-sort belongs on the header cell, not the button inside it. It is
      // what tells a screen reader the table's current ordering.
      aria-sort={
        sortable
          ? sortDirection === "asc"
            ? "ascending"
            : sortDirection === "desc"
              ? "descending"
              : "none"
          : undefined
      }
      style={{ width, ...style }}
      {...props}
    >
      {sortable ? (
        <button type="button" className="hos-table__sort" onClick={onSort}>
          <span>{children}</span>
          <SortIcon direction={sortDirection} />
        </button>
      ) : (
        children
      )}
    </th>
  );
});

export interface TableCellProps
  extends Omit<React.TdHTMLAttributes<HTMLTableCellElement>, "align"> {
  align?: "start" | "center" | "end";
  numeric?: boolean;
  /** Truncate with an ellipsis instead of wrapping. */
  truncate?: boolean;
}

export const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  function TableCell({ align, numeric, truncate, className, ...props }, ref) {
    const resolvedAlign = align ?? (numeric ? "end" : "start");
    return (
      <td
        ref={ref}
        className={cx("hos-table__cell", truncate && "hos-truncate", className)}
        data-align={resolvedAlign}
        data-numeric={numeric || undefined}
        {...props}
      />
    );
  },
);

export function TableCaption({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableCaptionElement>) {
  return <caption className={cx("hos-table__caption", className)} {...props} />;
}

function SortIcon({ direction }: { direction: SortDirection }) {
  return (
    <svg
      className="hos-table__sort-icon"
      data-direction={direction ?? "none"}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      {/* Both arrows are always drawn, with the inactive one dimmed. A single
          swapping glyph makes the column jump by a pixel on every sort. */}
      <path
        className="hos-table__sort-up"
        d="M8 3.5l3 3.5H5l3-3.5z"
        fill="currentColor"
      />
      <path
        className="hos-table__sort-down"
        d="M8 12.5l-3-3.5h6l-3 3.5z"
        fill="currentColor"
      />
    </svg>
  );
}

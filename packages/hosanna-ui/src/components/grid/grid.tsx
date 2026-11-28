"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { space } from "../../lib/space";

export interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Fixed column count. Ignored when `minItemWidth` is set. */
  columns?: number;
  /**
   * Responsive mode: fit as many columns of at least this width as will
   * fit. Reflows on container width without a single media query.
   */
  minItemWidth?: string;
  gap?: number | string;
  /** Overrides `gap` on one axis. */
  rowGap?: number | string;
  columnGap?: number | string;
  align?: "start" | "center" | "end" | "stretch";
  as?: React.ElementType;
}

export const Grid = React.forwardRef<HTMLDivElement, GridProps>(function Grid(
  {
    columns,
    minItemWidth,
    gap = 4,
    rowGap,
    columnGap,
    align,
    as: Component = "div",
    className,
    style,
    ...props
  },
  ref,
) {
  // `auto-fit` + `minmax(min(width, 100%), 1fr)`: the inner min() is what stops
  // the track from overflowing when the container is narrower than one item.
  const template = minItemWidth
    ? `repeat(auto-fit, minmax(min(${minItemWidth}, 100%), 1fr))`
    : columns
      ? `repeat(${columns}, minmax(0, 1fr))`
      : undefined;

  return (
    <Component
      ref={ref}
      className={cx("hos-grid", className)}
      style={
        {
          "--hos-grid-template": template,
          "--hos-grid-gap": space(gap),
          "--hos-grid-row-gap": space(rowGap),
          "--hos-grid-column-gap": space(columnGap),
          "--hos-grid-align": align,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  );
});

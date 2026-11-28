"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { space } from "../../lib/space";

type Align = "start" | "center" | "end" | "stretch" | "baseline";
type Justify = "start" | "center" | "end" | "between" | "around" | "evenly";

export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: "row" | "column";
  /** Step on the 4px scale, or any CSS length. */
  gap?: number | string;
  align?: Align;
  justify?: Justify;
  wrap?: boolean;
  /** Fill the cross axis. */
  grow?: boolean;
  as?: React.ElementType;
}

const ALIGN: Record<Align, string> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  stretch: "stretch",
  baseline: "baseline",
};

const JUSTIFY: Record<Justify, string> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  between: "space-between",
  around: "space-around",
  evenly: "space-evenly",
};

/**
 * One-dimensional flex layout.
 *
 * Values are written as CSS custom properties rather than inline `display` /
 * `flex-direction`, so a stylesheet can still override the layout at a
 * breakpoint — inline styles would win over any media query.
 */
export const Stack = React.forwardRef<HTMLDivElement, StackProps>(
  function Stack(
    {
      direction = "column",
      gap = 2,
      align,
      justify,
      wrap,
      grow,
      as: Component = "div",
      className,
      style,
      ...props
    },
    ref,
  ) {
    return (
      <Component
        ref={ref}
        className={cx("hos-stack", className)}
        data-direction={direction}
        data-wrap={wrap || undefined}
        data-grow={grow || undefined}
        style={
          {
            "--hos-stack-gap": space(gap),
            "--hos-stack-align": align ? ALIGN[align] : undefined,
            "--hos-stack-justify": justify ? JUSTIFY[justify] : undefined,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      />
    );
  },
);

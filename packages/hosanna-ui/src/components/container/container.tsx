"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { space } from "../../lib/space";

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
  /** Horizontal padding. Defaults to 4 (16px). */
  padding?: number | string;
  as?: React.ElementType;
}

/** Centred, width-limited page column. */
export const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
  function Container(
    { size = "xl", padding = 4, as: Component = "div", className, style, ...props },
    ref,
  ) {
    return (
      <Component
        ref={ref}
        className={cx("hos-container", className)}
        data-size={size}
        style={
          { "--hos-container-padding": space(padding), ...style } as React.CSSProperties
        }
        {...props}
      />
    );
  },
);

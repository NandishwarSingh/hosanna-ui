"use client";

import * as React from "react";
import { cx } from "../../lib/cx";

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  /** Optional text set into the rule ("or", "Advanced"). */
  label?: React.ReactNode;
  /**
   * Whether the rule carries meaning. A separator that merely tidies up the
   * visuals should stay `false` so screen readers do not announce it.
   */
  semantic?: boolean;
}

export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  function Separator(
    { orientation = "horizontal", label, semantic = false, className, ...props },
    ref,
  ) {
    return (
      <div
        ref={ref}
        className={cx("hos-separator", className)}
        data-orientation={orientation}
        data-labelled={label ? "" : undefined}
        role={semantic ? "separator" : "none"}
        aria-orientation={semantic ? orientation : undefined}
        {...props}
      >
        {label && <span className="hos-separator__label">{label}</span>}
      </div>
    );
  },
);

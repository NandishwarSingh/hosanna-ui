"use client";

import * as React from "react";
import { cx } from "../../lib/cx";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /** Adds the required marker. */
  required?: boolean;
  /** Adds an "optional" hint — use in forms where most fields are required. */
  optional?: boolean;
  size?: "sm" | "md";
}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  function Label(
    { required, optional, size = "md", className, children, ...props },
    ref,
  ) {
    return (
      <label
        ref={ref}
        className={cx("hos-label", className)}
        data-size={size}
        {...props}
      >
        {children}
        {/* aria-hidden because the control itself carries `required` /
         * aria-required — without this the requirement is announced twice. */}
        {required && (
          <span className="hos-label__required" aria-hidden="true">
            *
          </span>
        )}
        {optional && !required && (
          <span className="hos-label__optional">optional</span>
        )}
      </label>
    );
  },
);

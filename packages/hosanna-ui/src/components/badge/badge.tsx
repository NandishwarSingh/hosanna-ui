"use client";

import * as React from "react";
import { cx } from "../../lib/cx";

export type BadgeTone =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "info";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  variant?: "subtle" | "solid" | "outline";
  size?: "sm" | "md";
  /** Leading status dot. */
  dot?: boolean;
  /** Renders a removal button. Makes the badge a control, not just a label. */
  onRemove?: () => void;
  removeLabel?: string;
}

/**
 * A short status or category label.
 *
 * Colour alone never carries the meaning — the text does. A tone is a
 * reinforcement, which is what keeps the component readable for the ~8% of men
 * with a colour vision deficiency.
 */
export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  function Badge(
    {
      tone = "neutral",
      variant = "subtle",
      size = "md",
      dot,
      onRemove,
      removeLabel,
      className,
      children,
      ...props
    },
    ref,
  ) {
    return (
      <span
        ref={ref}
        className={cx("hos-badge", className)}
        data-tone={tone}
        data-variant={variant}
        data-size={size}
        {...props}
      >
        {dot && <span className="hos-badge__dot" aria-hidden="true" />}
        <span className="hos-badge__label">{children}</span>
        {onRemove && (
          <button
            type="button"
            className="hos-badge__remove"
            onClick={onRemove}
            aria-label={
              removeLabel ??
              (typeof children === "string" ? `Remove ${children}` : "Remove")
            }
          >
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </span>
    );
  },
);

"use client";

import * as React from "react";
import { cx } from "../../lib/cx";

export type SpinnerVariant = "ring" | "dots" | "bars";
export type SpinnerSize = "xs" | "sm" | "md" | "lg";

export interface SpinnerProps extends React.SVGAttributes<SVGSVGElement> {
  variant?: SpinnerVariant;
  size?: SpinnerSize;
  /**
   * Announced to assistive tech. Pass `null` when the spinner sits inside
   * something that already announces the busy state (a loading Button, a
   * container with aria-busy) — otherwise screen readers say it twice.
   */
  label?: string | null;
}

const SIZE_PX: Record<SpinnerSize, number> = { xs: 12, sm: 14, md: 16, lg: 20 };

/**
 * Indeterminate loading indicator.
 *
 * Pure SVG + CSS: no JS ticking a frame loop, and the animation runs on the
 * compositor, so it keeps spinning smoothly even while the main thread is busy
 * doing the very work the spinner is reporting on.
 */
export const Spinner = React.forwardRef<SVGSVGElement, SpinnerProps>(
  function Spinner(
    { variant = "ring", size = "md", label = "Loading", className, ...props },
    ref,
  ) {
    const px = SIZE_PX[size];
    const a11y =
      label === null
        ? { "aria-hidden": true as const }
        : { role: "status" as const, "aria-label": label };

    return (
      <svg
        ref={ref}
        className={cx("hos-spinner", className)}
        data-variant={variant}
        data-size={size}
        width={px}
        height={px}
        viewBox="0 0 24 24"
        fill="none"
        {...a11y}
        {...props}
      >
        {variant === "ring" && (
          <>
            {/* Track and indicator share a circle so the stroke weight matches
                exactly at every size. */}
            <circle
              className="hos-spinner__track"
              cx="12"
              cy="12"
              r="9"
              strokeWidth="2.5"
            />
            <circle
              className="hos-spinner__indicator"
              cx="12"
              cy="12"
              r="9"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </>
        )}

        {variant === "dots" && (
          <>
            <circle className="hos-spinner__dot" cx="5" cy="12" r="2.5" />
            <circle className="hos-spinner__dot" cx="12" cy="12" r="2.5" />
            <circle className="hos-spinner__dot" cx="19" cy="12" r="2.5" />
          </>
        )}

        {variant === "bars" && (
          <>
            <rect className="hos-spinner__bar" x="3" y="8" width="3.5" height="8" rx="1.75" />
            <rect className="hos-spinner__bar" x="10.25" y="8" width="3.5" height="8" rx="1.75" />
            <rect className="hos-spinner__bar" x="17.5" y="8" width="3.5" height="8" rx="1.75" />
          </>
        )}
      </svg>
    );
  },
);

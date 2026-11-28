"use client";

import * as React from "react";
import { cx } from "../../lib/cx";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** `text` sizes itself to the line-height so it sits on the text baseline. */
  variant?: "text" | "rect" | "circle";
  width?: number | string;
  height?: number | string;
  /** For `text`: render N lines, the last one short. */
  lines?: number;
  /** Static shape with no shimmer — for long lists where motion would swarm. */
  still?: boolean;
}

/**
 * Placeholder for content that has not arrived.
 *
 * Skeletons must match the shape of what replaces them. A placeholder of the
 * wrong size is worse than a spinner: the page visibly jumps when the real
 * content lands, and the user loses their place.
 *
 * The whole group is hidden from assistive tech — a screen reader announcing
 * eight empty boxes is noise. Put `aria-busy` on the region instead.
 */
export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  function Skeleton(
    { variant = "text", width, height, lines = 1, still, className, style, ...props },
    ref,
  ) {
    const shared = {
      className: cx("hos-skeleton", className),
      "data-variant": variant,
      "data-still": still || undefined,
      "aria-hidden": true as const,
      style: {
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
        ...style,
      },
    };

    if (variant === "text" && lines > 1) {
      return (
        <div ref={ref} className="hos-skeleton__lines" aria-hidden="true" {...props}>
          {Array.from({ length: lines }, (_, index) => (
            <div
              key={index}
              {...shared}
              // The last line runs short, the way a real paragraph does.
              style={{
                ...shared.style,
                width: index === lines - 1 ? "62%" : shared.style.width,
              }}
            />
          ))}
        </div>
      );
    }

    return <div ref={ref} {...shared} {...props} />;
  },
);

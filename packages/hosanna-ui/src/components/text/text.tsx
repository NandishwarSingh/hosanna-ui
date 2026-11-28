"use client";

import * as React from "react";
import { cx } from "../../lib/cx";

/**
 * Product sizes run 2xs..3xl. The four display steps are the marketing
 * layer — a hero, a section opener, a landing page. They carry their own
 * leading and negative tracking, so they are not interchangeable with the
 * product scale and should not appear inside an app surface.
 */
export type TextSize =
  | "display-xl"
  | "display-lg"
  | "display-md"
  | "display-sm"
  | "2xs"
  | "xs"
  | "sm"
  | "base"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl";
export type TextTone = "default" | "muted" | "subtle" | "accent" | "danger" | "success" | "warning";

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  size?: TextSize;
  tone?: TextTone;
  weight?: "normal" | "medium" | "semibold";
  /** Tabular figures — for anything in a column that should line up. */
  numeric?: boolean;
  mono?: boolean;
  truncate?: boolean;
  /** Clamp to N lines. */
  clamp?: number;
  as?: React.ElementType;
}

/** Body text with the design system's scale and tones applied. */
export const Text = React.forwardRef<HTMLElement, TextProps>(function Text(
  {
    size = "base",
    tone = "default",
    weight,
    numeric,
    mono,
    truncate,
    clamp,
    as: Component = "p",
    className,
    style,
    ...props
  },
  ref,
) {
  return (
    <Component
      ref={ref}
      className={cx(
        "hos-text",
        truncate && "hos-truncate",
        clamp && "hos-clamp",
        mono && "hos-mono",
        numeric && "hos-tabular",
        className,
      )}
      data-size={size}
      data-tone={tone}
      data-weight={weight}
      style={
        clamp ? ({ "--hos-clamp-lines": clamp, ...style } as React.CSSProperties) : style
      }
      {...props}
    />
  );
});

export interface HeadingProps extends Omit<TextProps, "as"> {
  /**
   * Heading level. Choose it from the document outline, then set `size`
   * separately if the visual weight needs to differ — a page must not skip
   * levels just to get smaller text.
   */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}

export const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  function Heading({ level = 2, size, weight = "semibold", className, ...props }, ref) {
    const Component = `h${level}` as React.ElementType;
    const defaultSize: TextSize =
      level === 1 ? "2xl" : level === 2 ? "xl" : level === 3 ? "lg" : "md";

    return (
      <Text
        ref={ref}
        as={Component}
        size={size ?? defaultSize}
        weight={weight}
        className={cx("hos-heading", className)}
        {...props}
      />
    );
  },
) as React.ForwardRefExoticComponent<
  HeadingProps & React.RefAttributes<HTMLHeadingElement>
>;

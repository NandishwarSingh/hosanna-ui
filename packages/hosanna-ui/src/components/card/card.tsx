"use client";

import * as React from "react";
import { cx } from "../../lib/cx";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * `outlined` is the default and the right answer nearly always. `raised` adds
   * a shadow and should be reserved for surfaces that genuinely float.
   */
  variant?: "outlined" | "raised" | "ghost";
  /** Adds hover/active affordances. Requires the card to be actionable. */
  interactive?: boolean;
  as?: React.ElementType;
}

/**
 * A framed surface.
 *
 * Use it for repeated items in a collection, or for a genuinely separate tool
 * on the page. Do not use it to decorate a single block of content, and never
 * nest one card inside another — at that point the border is adding a line
 * without adding meaning.
 */
export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = "outlined", interactive, as: Component = "div", className, ...props },
  ref,
) {
  return (
    <Component
      ref={ref}
      className={cx("hos-card", className)}
      data-variant={variant}
      data-interactive={interactive || undefined}
      {...props}
    />
  );
});

export const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function CardHeader({ className, ...props }, ref) {
  return <div ref={ref} className={cx("hos-card__header", className)} {...props} />;
});

export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Pick the level that fits the page outline — not the one that looks right. */
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
}

export const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  function CardTitle({ as: Component = "h3", className, ...props }, ref) {
    return (
      <Component ref={ref} className={cx("hos-card__title", className)} {...props} />
    );
  },
);

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(function CardDescription({ className, ...props }, ref) {
  return <p ref={ref} className={cx("hos-card__description", className)} {...props} />;
});

export const CardBody = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function CardBody({ className, ...props }, ref) {
  return <div ref={ref} className={cx("hos-card__body", className)} {...props} />;
});

export const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function CardFooter({ className, ...props }, ref) {
  return <div ref={ref} className={cx("hos-card__footer", className)} {...props} />;
});

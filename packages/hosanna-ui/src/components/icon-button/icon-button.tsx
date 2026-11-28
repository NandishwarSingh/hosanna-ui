"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { Button, type ButtonProps } from "../button/button";
import { Tooltip } from "../tooltip/tooltip";
import type { Side } from "../../primitives/use-anchor-position";

export interface IconButtonProps
  extends Omit<ButtonProps, "startIcon" | "endIcon" | "children" | "fullWidth"> {
  /** The icon to render. Marked aria-hidden — `label` carries the meaning. */
  icon: React.ReactNode;
  /**
   * Required. An icon-only control has no accessible name otherwise, which
   * makes it unusable with a screen reader and unreachable by voice control.
   */
  label: string;
  /**
   * Show `label` in a real tooltip on hover and on keyboard focus.
   *
   * Pass a node instead of `true` when the hint should say more than the
   * accessible name does. The name still comes from `label` either way — the
   * tooltip is never the only copy of it.
   */
  tooltip?: boolean | React.ReactNode;
  /** Which side the tooltip sits on. */
  tooltipSide?: Side;
  /**
   * Render `label` as a native `title` attribute.
   *
   * Prefer `tooltip`: the native one cannot be styled, takes about a second to
   * appear, and never shows on keyboard focus.
   */
  showTitle?: boolean;
}

/** A square button containing a single icon. */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    { icon, label, tooltip, tooltipSide = "top", showTitle, className, ...props },
    ref,
  ) {
    const button = (
      <Button
        ref={ref}
        className={cx("hos-icon-button", className)}
        aria-label={label}
        title={showTitle ? label : undefined}
        {...props}
      >
        <span className="hos-icon-button__icon" aria-hidden="true">
          {icon}
        </span>
      </Button>
    );

    if (!tooltip) return button;

    return (
      <Tooltip content={tooltip === true ? label : tooltip} side={tooltipSide}>
        {button}
      </Tooltip>
    );
  },
);

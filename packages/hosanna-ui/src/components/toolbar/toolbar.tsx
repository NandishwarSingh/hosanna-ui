"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { Tooltip } from "../tooltip/tooltip";
import type { Side } from "../../primitives/use-anchor-position";
import { useRovingFocus } from "../../primitives/use-roving-focus";

export interface ToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  /** Visually group the controls into a single connected bar. */
  variant?: "plain" | "bordered";
  "aria-label"?: string;
}

/**
 * A grouped set of controls sharing one tab stop.
 *
 * Toolbars use the roving-tabindex pattern: Tab enters the toolbar once and
 * leaves it once, with the arrow keys moving between controls inside. Without
 * it, a formatting bar of fifteen buttons costs fifteen presses to tab past.
 *
 * Mark each control with `data-hos-item` to include it in the arrow-key order.
 * `<ToolbarButton>` does this for you.
 */
export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(
  function Toolbar(
    { orientation = "horizontal", variant = "plain", className, children, ...props },
    ref,
  ) {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const roving = useRovingFocus({
      containerRef,
      orientation,
      loop: false,
    });

    return (
      <div
        ref={(node) => {
          containerRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        role="toolbar"
        aria-orientation={orientation}
        className={cx("hos-toolbar", className)}
        data-orientation={orientation}
        data-variant={variant}
        onKeyDown={roving.onKeyDown}
        {...props}
      >
        {children}
      </div>
    );
  },
);

export interface ToolbarButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Toggle state — renders as aria-pressed. */
  pressed?: boolean;
  /** Only one control in the toolbar should have this. */
  defaultTabStop?: boolean;
  /**
   * A hint shown on hover and on keyboard focus.
   *
   * Toolbar controls are usually icon-only, so this is where a tooltip earns
   * its place. Wrap the toolbar in a `<TooltipProvider>` and reading along the
   * row costs one delay rather than one per button.
   */
  tooltip?: React.ReactNode;
  /** Which side the tooltip sits on. */
  tooltipSide?: Side;
}

export const ToolbarButton = React.forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  function ToolbarButton(
    { pressed, defaultTabStop, tooltip, tooltipSide = "top", className, disabled, ...props },
    ref,
  ) {
    const button = (
      <button
        ref={ref}
        type="button"
        className={cx("hos-toolbar__button", className)}
        data-hos-item=""
        data-disabled={disabled || undefined}
        data-pressed={pressed || undefined}
        aria-pressed={pressed}
        disabled={disabled}
        // Exactly one control is tabbable; the arrows reach the rest.
        tabIndex={defaultTabStop ? 0 : -1}
        {...props}
      />
    );

    if (!tooltip) return button;

    // Tooltip renders through Slot, so the button stays a direct child of the
    // toolbar and the roving-focus item query still finds it.
    return (
      <Tooltip content={tooltip} side={tooltipSide}>
        {button}
      </Tooltip>
    );
  },
);

export function ToolbarSeparator({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      className={cx("hos-toolbar__separator", className)}
      {...props}
    />
  );
}

/** Pushes everything after it to the far end of the toolbar. */
export function ToolbarSpacer({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cx("hos-toolbar__spacer", className)} {...props} />;
}

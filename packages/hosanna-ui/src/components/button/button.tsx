"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { Slot } from "../../primitives/slot";
import { Spinner } from "../spinner/spinner";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "link";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Swaps the label for a spinner and blocks activation. */
  loading?: boolean;
  /** Announced while loading. Defaults to the button's own label. */
  loadingLabel?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  fullWidth?: boolean;
  /** Render the child element instead of a <button> — for links. */
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "secondary",
      size = "md",
      loading = false,
      loadingLabel,
      startIcon,
      endIcon,
      fullWidth,
      asChild,
      className,
      children,
      disabled,
      onClick,
      type,
      ...props
    },
    ref,
  ) {
    // `disabled` and loading are handled differently on purpose. A truly
    // disabled button is removed from the tab order, which is correct for a
    // permanently unavailable action. A *loading* button is temporary, and
    // dropping it out of the tab order mid-interaction throws keyboard focus to
    // the top of the document — so it stays focusable and blocks activation
    // via aria-disabled plus a click guard instead.
    const blocked = loading || disabled;

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (blocked) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onClick?.(event);
    };

    // The button's own furniture: icon slots, the label wrapper, the loading
    // announcement. Built once and used for both branches below.
    const decorate = (label: React.ReactNode) => (
      <>
        {loading ? (
          <Spinner
            className="hos-button__spinner"
            size={size === "lg" ? "md" : "sm"}
            label={null}
          />
        ) : (
          startIcon !== undefined &&
          startIcon !== null && (
            <span className="hos-button__icon" aria-hidden="true">
              {startIcon}
            </span>
          )
        )}

        {/* The label stays in the DOM while loading so the button does not
            change width — a button that resizes under the cursor is how you
            get accidental double-clicks on the control beside it. */}
        {label !== undefined && label !== null && (
          <span className="hos-button__label">{label}</span>
        )}

        {!loading && endIcon !== undefined && endIcon !== null && (
          <span className="hos-button__icon" aria-hidden="true">
            {endIcon}
          </span>
        )}

        {loading && (
          <span className="hos-sr-only">{loadingLabel ?? "Loading"}</span>
        )}
      </>
    );

    const shared = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref: ref as any,
      className: cx("hos-button", className),
      "data-variant": variant,
      "data-size": size,
      "data-loading": loading || undefined,
      "data-full-width": fullWidth || undefined,
      "data-hos-focus": "",
      "aria-disabled": loading || undefined,
      "aria-busy": loading || undefined,
      onClick: handleClick,
      ...props,
    };

    // `asChild` has to hand Slot exactly one element. Wrapping the furniture
    // around the child — as the non-asChild branch does — would give Slot an
    // array, and Slot's isValidElement check rejects arrays by returning null,
    // which silently deletes the button from the page. So instead the child is
    // cloned and the furniture is placed *inside* it, which is also what makes
    // an anchor come out styled rather than an anchor nested in a button.
    if (asChild) {
      const child = React.Children.only(children) as React.ReactElement<{
        children?: React.ReactNode;
      }>;

      return (
        <Slot {...shared}>
          {React.cloneElement(child, undefined, decorate(child.props.children))}
        </Slot>
      );
    }

    return (
      <button
        {...shared}
        // Buttons inside a <form> submit by default; almost every bug this
        // causes is an accidental submit, so opt in explicitly instead.
        type={type ?? "button"}
        disabled={disabled}
      >
        {decorate(children)}
      </button>
    );
  },
);

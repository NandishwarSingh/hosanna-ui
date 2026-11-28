"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { useComposedRefs } from "../../lib/compose-refs";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { useFieldControl } from "../field/field-context";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Partially-checked state, for "select all" over a mixed selection. */
  indeterminate?: boolean;
  invalid?: boolean;
  size?: "sm" | "md";
  /** Inline label. Omit and use `<Field>` for a labelled block instead. */
  label?: React.ReactNode;
  description?: React.ReactNode;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    {
      indeterminate = false,
      invalid,
      size = "md",
      label,
      description,
      className,
      disabled,
      required,
      id,
      "aria-describedby": describedBy,
      ...props
    },
    ref,
  ) {
    const field = useFieldControl({ id, disabled, required, invalid, "aria-describedby": describedBy });
    const innerRef = React.useRef<HTMLInputElement>(null);
    const composedRef = useComposedRefs(ref, innerRef);
    const generatedId = React.useId();
    const controlId = field.id ?? generatedId;
    const descriptionId = description ? `${controlId}-description` : undefined;

    // `indeterminate` exists only as a DOM property — there is no attribute for
    // it, so React cannot set it declaratively and it has to be written here.
    useIsomorphicLayoutEffect(() => {
      if (innerRef.current) innerRef.current.indeterminate = indeterminate;
    }, [indeterminate]);

    const control = (
      <span className="hos-checkbox__box" aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none" className="hos-checkbox__mark">
          {indeterminate ? (
            <path
              d="M4 8h8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M3.5 8.5l3 3 6-6.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      </span>
    );

    return (
      <div
        className={cx("hos-checkbox", className)}
        data-size={size}
        data-disabled={field.disabled || undefined}
        data-invalid={field["aria-invalid"] || undefined}
      >
        <span className="hos-checkbox__control">
          {/* A real <input type="checkbox">, visually hidden but still hit-
           * testable and focusable. Keeps native form submission, autofill,
           * the space key, and screen-reader semantics for free — none of
           * which a div with role="checkbox" gets without reimplementation. */}
          <input
            ref={composedRef}
            type="checkbox"
            className="hos-checkbox__input"
            {...field}
            id={controlId}
            aria-describedby={
              [field["aria-describedby"], descriptionId].filter(Boolean).join(" ") ||
              undefined
            }
            // Announce the third state; the attribute is only valid as "mixed".
            aria-checked={indeterminate ? "mixed" : undefined}
            {...props}
          />
          {control}
        </span>

        {(label || description) && (
          <span className="hos-checkbox__text">
            {label && (
              <label className="hos-checkbox__label" htmlFor={controlId}>
                {label}
              </label>
            )}
            {description && (
              <span className="hos-checkbox__description" id={descriptionId}>
                {description}
              </span>
            )}
          </span>
        )}
      </div>
    );
  },
);

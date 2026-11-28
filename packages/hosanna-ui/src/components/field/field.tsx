"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { Label } from "../label/label";
import { FieldContext, type FieldContextValue } from "./field-context";

export interface FieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  label?: React.ReactNode;
  /** Persistent helper text. Always announced with the control. */
  description?: React.ReactNode;
  /** Presence marks the field invalid; announced politely on appearance. */
  error?: React.ReactNode;
  required?: boolean;
  optional?: boolean;
  disabled?: boolean;
  /** Override the generated control id. */
  id?: string;
  orientation?: "vertical" | "horizontal";
  children: React.ReactNode;
}

/**
 * Label + control + description + error, correctly associated.
 *
 * Everything a control needs to be accessible — `id`/`htmlFor`,
 * `aria-describedby`, `aria-invalid`, `aria-required` — is derived here and
 * handed to the child through context, so getting it right is the default
 * rather than something each form has to remember.
 */
export const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  function Field(
    {
      label,
      description,
      error,
      required = false,
      optional,
      disabled = false,
      id,
      orientation = "vertical",
      className,
      children,
      ...props
    },
    ref,
  ) {
    const generatedId = React.useId();
    const controlId = id ?? `${generatedId}-control`;
    const invalid = Boolean(error);

    const context = React.useMemo<FieldContextValue>(
      () => ({
        controlId,
        descriptionId: description ? `${controlId}-description` : undefined,
        errorId: error ? `${controlId}-error` : undefined,
        invalid,
        required,
        disabled,
      }),
      [controlId, description, error, invalid, required, disabled],
    );

    return (
      <FieldContext.Provider value={context}>
        <div
          ref={ref}
          className={cx("hos-field", className)}
          data-orientation={orientation}
          data-invalid={invalid || undefined}
          data-disabled={disabled || undefined}
          {...props}
        >
          {label !== undefined && label !== null && (
            <Label
              htmlFor={controlId}
              required={required}
              optional={optional}
              data-disabled={disabled || undefined}
            >
              {label}
            </Label>
          )}

          <div className="hos-field__control">{children}</div>

          {description && (
            <p className="hos-field__description" id={context.descriptionId}>
              {description}
            </p>
          )}

          {/* Always rendered so the live region exists in the accessibility
           * tree before the error appears — a region inserted at the same time
           * as its content is frequently not announced at all. */}
          <div
            className="hos-field__error"
            id={context.errorId}
            role="alert"
            aria-live="polite"
            hidden={!invalid}
          >
            {error}
          </div>
        </div>
      </FieldContext.Provider>
    );
  },
);

export { useFieldControl } from "./field-context";
export type { FieldContextValue } from "./field-context";

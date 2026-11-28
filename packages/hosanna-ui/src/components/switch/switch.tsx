"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { useFieldControl } from "../field/field-context";

export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  size?: "sm" | "md";
  label?: React.ReactNode;
  description?: React.ReactNode;
  /** Put the label before the control — the usual shape for a settings row. */
  labelPosition?: "start" | "end";
}

/**
 * An immediate on/off toggle.
 *
 * Built on a real checkbox with `role="switch"` so it keeps native form
 * participation and the space key, while being announced as "on/off" rather
 * than "checked/unchecked".
 *
 * Use it only for settings that apply the moment they change. Anything that
 * needs a Save button should be a Checkbox — a switch that does not take effect
 * immediately is misleading.
 */
export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  function Switch(
    {
      size = "md",
      label,
      description,
      labelPosition = "end",
      className,
      disabled,
      id,
      "aria-describedby": describedBy,
      ...props
    },
    ref,
  ) {
    const field = useFieldControl({ id, disabled, "aria-describedby": describedBy });
    const generatedId = React.useId();
    const controlId = field.id ?? generatedId;
    const descriptionId = description ? `${controlId}-description` : undefined;

    const text = (label || description) && (
      <span className="hos-switch__text">
        {label && (
          <label className="hos-switch__label" htmlFor={controlId}>
            {label}
          </label>
        )}
        {description && (
          <span className="hos-switch__description" id={descriptionId}>
            {description}
          </span>
        )}
      </span>
    );

    return (
      <div
        className={cx("hos-switch", className)}
        data-size={size}
        data-label-position={labelPosition}
        data-disabled={field.disabled || undefined}
      >
        {labelPosition === "start" && text}

        <span className="hos-switch__control">
          <input
            ref={ref}
            type="checkbox"
            role="switch"
            className="hos-switch__input"
            {...field}
            id={controlId}
            aria-describedby={
              [field["aria-describedby"], descriptionId].filter(Boolean).join(" ") ||
              undefined
            }
            {...props}
          />
          <span className="hos-switch__track" aria-hidden="true">
            <span className="hos-switch__thumb" />
          </span>
        </span>

        {labelPosition === "end" && text}
      </div>
    );
  },
);

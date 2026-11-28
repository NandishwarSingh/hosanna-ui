"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { useFieldControl } from "../field/field-context";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: InputSize;
  invalid?: boolean;
  /** Leading adornment — an icon, a prefix like "https://", a currency symbol. */
  startSlot?: React.ReactNode;
  /** Trailing adornment. Interactive content here stays keyboard reachable. */
  endSlot?: React.ReactNode;
  /** Applied to the bordered wrapper rather than the bare <input>. */
  wrapperClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      size = "md",
      invalid,
      startSlot,
      endSlot,
      className,
      wrapperClassName,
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

    // The wrapper carries the border, background and focus ring so adornments
    // sit inside the control's box. Clicking the padding around the text — the
    // wrapper, not the input — must still focus the field.
    const focusInput = (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) innerRef.current?.focus();
    };

    return (
      <div
        className={cx("hos-input", wrapperClassName)}
        data-size={size}
        data-invalid={field["aria-invalid"] || undefined}
        data-disabled={field.disabled || undefined}
        onMouseDown={focusInput}
      >
        {startSlot != null && (
          <span className="hos-input__slot" data-position="start">
            {startSlot}
          </span>
        )}

        <input
          ref={(node) => {
            innerRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          className={cx("hos-input__control", className)}
          {...field}
          {...props}
        />

        {endSlot != null && (
          <span className="hos-input__slot" data-position="end">
            {endSlot}
          </span>
        )}
      </div>
    );
  },
);

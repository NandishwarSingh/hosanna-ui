"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { useControllableState } from "../../lib/use-controllable-state";
import { useFieldControl } from "../field/field-context";

interface RadioGroupContextValue {
  name: string;
  value: string | undefined;
  setValue: (value: string) => void;
  disabled: boolean;
  invalid: boolean;
  size: "sm" | "md";
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  size?: "sm" | "md";
  orientation?: "vertical" | "horizontal";
  children: React.ReactNode;
}

/**
 * A set of mutually exclusive options.
 *
 * Arrow-key navigation and the roving tab stop come from the browser's native
 * radio grouping — every child is a real `<input type="radio">` sharing a
 * `name`, so Tab enters the group once and the arrows move within it without
 * any JavaScript.
 */
export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  function RadioGroup(
    {
      name,
      value,
      defaultValue,
      onValueChange,
      disabled = false,
      invalid = false,
      size = "md",
      orientation = "vertical",
      className,
      children,
      ...props
    },
    ref,
  ) {
    const field = useFieldControl({ disabled, invalid });
    const generatedName = React.useId();

    const [selected, setSelected] = useControllableState<string | undefined>({
      value,
      defaultValue,
      onChange: onValueChange as ((value: string | undefined) => void) | undefined,
    });

    const context = React.useMemo<RadioGroupContextValue>(
      () => ({
        name: name ?? generatedName,
        value: selected,
        setValue: setSelected,
        disabled: field.disabled ?? false,
        invalid: Boolean(field["aria-invalid"]),
        size,
      }),
      [name, generatedName, selected, setSelected, field.disabled, field, size],
    );

    return (
      <RadioGroupContext.Provider value={context}>
        <div
          ref={ref}
          role="radiogroup"
          className={cx("hos-radio-group", className)}
          data-orientation={orientation}
          aria-invalid={field["aria-invalid"]}
          aria-required={field["aria-required"]}
          aria-describedby={field["aria-describedby"]}
          {...props}
        >
          {children}
        </div>
      </RadioGroupContext.Provider>
    );
  },
);

export interface RadioProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  value: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  size?: "sm" | "md";
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  function Radio(
    { value, label, description, size, className, disabled, id, ...props },
    ref,
  ) {
    const group = React.useContext(RadioGroupContext);
    const generatedId = React.useId();
    const controlId = id ?? generatedId;
    const descriptionId = description ? `${controlId}-description` : undefined;

    const isDisabled = disabled || group?.disabled;
    const resolvedSize = size ?? group?.size ?? "md";

    return (
      <div
        className={cx("hos-radio", className)}
        data-size={resolvedSize}
        data-disabled={isDisabled || undefined}
        data-invalid={group?.invalid || undefined}
      >
        <span className="hos-radio__control">
          <input
            ref={ref}
            type="radio"
            className="hos-radio__input"
            id={controlId}
            name={group?.name}
            value={value}
            checked={group ? group.value === value : undefined}
            onChange={(event) => {
              group?.setValue(value);
              props.onChange?.(event);
            }}
            disabled={isDisabled}
            aria-describedby={descriptionId}
            {...props}
          />
          <span className="hos-radio__dot" aria-hidden="true" />
        </span>

        {(label || description) && (
          <span className="hos-radio__text">
            {label && (
              <label className="hos-radio__label" htmlFor={controlId}>
                {label}
              </label>
            )}
            {description && (
              <span className="hos-radio__description" id={descriptionId}>
                {description}
              </span>
            )}
          </span>
        )}
      </div>
    );
  },
);

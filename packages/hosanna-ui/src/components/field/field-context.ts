"use client";

import * as React from "react";

export interface FieldContextValue {
  /** id given to the control, referenced by the label's htmlFor. */
  controlId: string;
  descriptionId: string | undefined;
  errorId: string | undefined;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

export const FieldContext = React.createContext<FieldContextValue | null>(null);

/**
 * Wires a control into its surrounding `<Field>`.
 *
 * Returns the id, ARIA description links, and invalid/required/disabled state
 * that the field established, so `<Field label="Email"><Input/></Field>` is
 * fully labelled and described with no ids written by hand. Controls used
 * outside a Field get an empty object and behave normally.
 *
 * Props passed directly to a control always win over the field's values —
 * inheritance is a default, not an override.
 */
export function useFieldControl(overrides?: {
  id?: string | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  invalid?: boolean | undefined;
  "aria-describedby"?: string | undefined;
}): {
  id: string | undefined;
  disabled: boolean | undefined;
  required: boolean | undefined;
  "aria-invalid": true | undefined;
  "aria-required": true | undefined;
  "aria-describedby": string | undefined;
} {
  const field = React.useContext(FieldContext);

  const describedBy =
    [
      overrides?.["aria-describedby"],
      field?.descriptionId,
      // The error is referenced rather than made the label, so screen readers
      // read "Email, edit text, must be a school address" instead of losing
      // the field's actual name.
      field?.invalid ? field.errorId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const invalid = overrides?.invalid ?? field?.invalid ?? false;
  const required = overrides?.required ?? field?.required;
  const disabled = overrides?.disabled ?? field?.disabled;

  return {
    id: overrides?.id ?? field?.controlId,
    disabled,
    required,
    "aria-invalid": invalid || undefined,
    "aria-required": required || undefined,
    "aria-describedby": describedBy,
  };
}

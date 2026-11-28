import * as React from "react";
import { useEventCallback } from "./use-event-callback";

export interface UseControllableStateParams<T> {
  /** Controlled value. Passing anything other than `undefined` takes control. */
  value?: T | undefined;
  /** Initial value when uncontrolled. */
  defaultValue: T;
  onChange?: ((value: T) => void) | undefined;
}

/**
 * One state hook that works controlled or uncontrolled, chosen by whether
 * `value` is `undefined`. Every stateful component in the library uses it, so
 * `<Dialog open onOpenChange>` and `<Dialog defaultOpen>` are both valid without
 * the component branching on it.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateParams<T>): [T, (next: React.SetStateAction<T>) => void] {
  const [uncontrolled, setUncontrolled] = React.useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const resolved = isControlled ? value : uncontrolled;

  const handleChange = useEventCallback(onChange);

  // Read through a ref so the setter identity stays stable even while the
  // resolved value changes every render.
  const resolvedRef = React.useRef(resolved);
  resolvedRef.current = resolved;
  const isControlledRef = React.useRef(isControlled);
  isControlledRef.current = isControlled;

  const setValue = React.useCallback(
    (next: React.SetStateAction<T>) => {
      const nextValue =
        typeof next === "function"
          ? (next as (prev: T) => T)(resolvedRef.current)
          : next;

      if (Object.is(nextValue, resolvedRef.current)) return;

      if (!isControlledRef.current) setUncontrolled(nextValue);
      handleChange(nextValue);
    },
    [handleChange],
  );

  return [resolved, setValue];
}

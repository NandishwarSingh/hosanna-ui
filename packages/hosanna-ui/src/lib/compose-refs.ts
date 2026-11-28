import * as React from "react";

type PossibleRef<T> = React.Ref<T> | undefined;

export function setRef<T>(ref: PossibleRef<T>, value: T): void {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref !== null && ref !== undefined) {
    (ref as React.MutableRefObject<T>).current = value;
  }
}

/** Fans one node out to several refs (a forwarded ref plus an internal one). */
export function composeRefs<T>(
  ...refs: PossibleRef<T>[]
): (node: T | null) => void {
  return (node) => {
    for (const ref of refs) setRef(ref, node);
  };
}

export function useComposedRefs<T>(
  ...refs: PossibleRef<T>[]
): (node: T | null) => void {
  // The ref list is positional and stable across renders for every call site in
  // this library, so spreading it as the dependency array is safe.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return React.useCallback(composeRefs(...refs), refs);
}

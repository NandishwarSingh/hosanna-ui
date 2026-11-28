import * as React from "react";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";

/**
 * Returns a stable function identity that always calls the latest `fn`.
 *
 * Lets long-lived listeners (document keydown, ResizeObserver, timers) be
 * registered once instead of being torn down and re-attached on every render
 * that produces a new inline callback.
 */
export function useEventCallback<Args extends unknown[], Return>(
  fn: ((...args: Args) => Return) | undefined,
): (...args: Args) => Return | undefined {
  const ref = React.useRef(fn);

  useIsomorphicLayoutEffect(() => {
    ref.current = fn;
  });

  return React.useCallback((...args: Args) => ref.current?.(...args), []);
}

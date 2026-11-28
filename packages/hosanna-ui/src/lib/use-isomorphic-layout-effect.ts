import * as React from "react";

/**
 * `useLayoutEffect` in the browser, `useEffect` on the server.
 *
 * Purely to silence React's server-render warning — every use of it in this
 * library measures or focuses DOM, which never runs during SSR anyway.
 */
export const useIsomorphicLayoutEffect =
  typeof document !== "undefined" ? React.useLayoutEffect : React.useEffect;

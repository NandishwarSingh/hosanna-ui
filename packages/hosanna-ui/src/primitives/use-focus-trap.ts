"use client";

import * as React from "react";
import { activeElement, contains, ownerDocument } from "../lib/dom";
import { getInitialFocus, getTabbable } from "../lib/tabbable";
import { useEventCallback } from "../lib/use-event-callback";
import { isTopLayer, pushLayer, removeLayer } from "./layer-stack";

export interface UseFocusTrapOptions {
  enabled: boolean;
  containerRef: React.RefObject<HTMLElement | null>;
  /** Focus this instead of the first tabbable when the trap engages. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Focus this on release instead of whatever was focused before. */
  returnFocusRef?: React.RefObject<HTMLElement | null>;
  /** Skip moving focus in on open (a menu that keeps focus on its trigger). */
  autoFocus?: boolean;
  /** Skip restoring focus on close. */
  returnFocus?: boolean;
}

/**
 * Confines Tab focus to a container while it is open, then gives focus back.
 *
 * Three separate obligations, all required for a modal to be usable by keyboard
 * and screen-reader users:
 *   1. move focus in on open, so the next Tab starts inside the layer
 *   2. wrap Tab / Shift+Tab at the boundaries
 *   3. restore focus to the trigger on close, so the user is not dumped at the
 *      top of the document
 *
 * A `focusin` guard backs up (2), because focus can also arrive from outside
 * without a keypress — browser find-in-page, autofill dropdowns, and
 * programmatic `.focus()` calls in application code.
 */
export function useFocusTrap({
  enabled,
  containerRef,
  initialFocusRef,
  returnFocusRef,
  autoFocus = true,
  returnFocus = true,
}: UseFocusTrapOptions): void {
  const previouslyFocused = React.useRef<HTMLElement | null>(null);
  const layerId = React.useMemo(() => Symbol("hos-focus-trap"), []);

  const getInitialTarget = useEventCallback(() => {
    const explicit = initialFocusRef?.current;
    if (explicit) return explicit;
    return getInitialFocus(containerRef.current);
  });

  React.useEffect(() => {
    if (!enabled) return;
    pushLayer(layerId);
    return () => removeLayer(layerId);
  }, [enabled, layerId]);

  // Move focus in / restore it out.
  React.useEffect(() => {
    if (!enabled) return;

    const doc = ownerDocument(containerRef.current);
    previouslyFocused.current = activeElement(doc);

    let frame = 0;
    if (autoFocus) {
      // Wait a frame: the layer may still be mid enter-animation, and focusing
      // an element that is still `opacity: 0` / off-screen makes some browsers
      // scroll the page to it.
      frame = requestAnimationFrame(() => {
        const target = getInitialTarget();
        target?.focus({ preventScroll: true });
      });
    }

    return () => {
      cancelAnimationFrame(frame);
      if (!returnFocus) return;

      const target = returnFocusRef?.current ?? previouslyFocused.current;
      // Only restore if focus is still ours to give — if the app has already
      // moved focus somewhere deliberate, stealing it back is worse.
      const current = activeElement(doc);
      const focusIsLoose =
        current === null || current === doc.body || contains(containerRef.current, current);

      if (target?.isConnected && focusIsLoose) {
        target.focus({ preventScroll: true });
      }
    };
  }, [enabled, autoFocus, returnFocus, containerRef, returnFocusRef, getInitialTarget, layerId]);

  // Wrap Tab at the boundaries, and pull focus back if it escapes.
  React.useEffect(() => {
    if (!enabled) return;

    const doc = ownerDocument(containerRef.current);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || event.defaultPrevented) return;
      if (!isTopLayer(layerId)) return;

      const container = containerRef.current;
      if (!container) return;

      const tabbables = getTabbable(container);
      if (tabbables.length === 0) {
        // Nothing to tab to — hold focus on the container itself rather than
        // letting Tab walk out into the page behind.
        event.preventDefault();
        container.focus({ preventScroll: true });
        return;
      }

      const first = tabbables[0]!;
      const last = tabbables[tabbables.length - 1]!;
      const current = activeElement(doc);

      if (event.shiftKey && (current === first || current === container)) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    const onFocusIn = (event: FocusEvent) => {
      if (!isTopLayer(layerId)) return;
      const container = containerRef.current;
      if (!container) return;
      if (contains(container, event.target as Node)) return;
      // Focus landed outside without a Tab we could intercept — reel it in.
      (getInitialTarget() ?? container).focus({ preventScroll: true });
    };

    doc.addEventListener("keydown", onKeyDown, true);
    doc.addEventListener("focusin", onFocusIn, true);
    return () => {
      doc.removeEventListener("keydown", onKeyDown, true);
      doc.removeEventListener("focusin", onFocusIn, true);
    };
  }, [enabled, containerRef, layerId, getInitialTarget]);
}

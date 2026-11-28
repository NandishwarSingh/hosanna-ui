"use client";

import * as React from "react";
import { useIsomorphicLayoutEffect } from "../lib/use-isomorphic-layout-effect";

/**
 * Keeps an element mounted until its exit animation finishes.
 *
 * The contract every overlay in this library follows:
 *   1. the component renders `data-state="open" | "closed"` from the *prop*
 *   2. CSS attaches enter/exit `@keyframes` to those two states
 *   3. this hook unmounts on `animationend`
 *
 * Exit transitions are deliberately animation-based rather than
 * transition-based: `animationend` fires reliably even when the element is
 * being removed, whereas a transition on an unmounting node frequently never
 * completes. If the element has no exit animation, unmount is synchronous.
 */
export function usePresence(present: boolean): {
  isPresent: boolean;
  /**
   * The mounted element, or null before it exists.
   *
   * `Portal` mounts its children a commit later than the one that flipped
   * `present`, so an effect keyed only on `present` runs while the panel is
   * still absent from the DOM. Depend on this instead when the work needs the
   * element — focusing an item, measuring it — and it will run on the commit
   * where the element actually appears.
   */
  node: HTMLElement | null;
  ref: (node: HTMLElement | null) => void;
} {
  const [node, setNode] = React.useState<HTMLElement | null>(null);
  const [isPresent, setIsPresent] = React.useState(present);

  useIsomorphicLayoutEffect(() => {
    if (present) {
      setIsPresent(true);
      return;
    }

    // Nothing rendered (or nothing to animate) — drop it immediately.
    if (!node) {
      setIsPresent(false);
      return;
    }

    // Runs after React has committed `data-state="closed"`, so the computed
    // style here already reflects the exit keyframes.
    const styles = getComputedStyle(node);
    const hasExitAnimation =
      styles.animationName !== "none" &&
      styles.display !== "none" &&
      parseFloat(styles.animationDuration) > 0;

    if (!hasExitAnimation) {
      setIsPresent(false);
      return;
    }

    const handleEnd = (event: AnimationEvent) => {
      // Ignore animations bubbling up from descendants.
      if (event.target !== node) return;
      setIsPresent(false);
    };

    node.addEventListener("animationend", handleEnd);
    node.addEventListener("animationcancel", handleEnd);
    return () => {
      node.removeEventListener("animationend", handleEnd);
      node.removeEventListener("animationcancel", handleEnd);
    };
  }, [present, node]);

  return { isPresent, node, ref: setNode };
}

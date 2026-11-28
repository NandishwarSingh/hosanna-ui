"use client";

import { canUseDOM } from "../lib/dom";
import { useIsomorphicLayoutEffect } from "../lib/use-isomorphic-layout-effect";

let lockCount = 0;
let restore: (() => void) | null = null;

function lock() {
  // Nested layers (a confirm dialog over a drawer) must not each apply and then
  // each release the lock — only the outermost one owns the body style.
  if (lockCount++ > 0) return;

  const body = document.body;
  const previousOverflow = body.style.overflow;
  const previousPaddingRight = body.style.paddingRight;

  // Removing the scrollbar widens the viewport and shifts the whole page.
  // Padding the body by the scrollbar's width holds the layout still.
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
  if (scrollbarWidth > 0) {
    const current = parseFloat(getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${current + scrollbarWidth}px`;
  }
  body.style.overflow = "hidden";

  restore = () => {
    body.style.overflow = previousOverflow;
    body.style.paddingRight = previousPaddingRight;
  };
}

function unlock() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount > 0) return;
  restore?.();
  restore = null;
}

/** Prevents background scroll while a modal layer is open. */
export function useScrollLock(enabled: boolean): void {
  useIsomorphicLayoutEffect(() => {
    if (!enabled || !canUseDOM) return;
    lock();
    return unlock;
  }, [enabled]);
}

/** Escape hatch for imperative flows outside React's lifecycle. */
export const scrollLock = { lock, unlock };

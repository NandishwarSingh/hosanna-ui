"use client";

import * as React from "react";
import { ownerWindow } from "../lib/dom";
import { useIsomorphicLayoutEffect } from "../lib/use-isomorphic-layout-effect";

export type Side = "top" | "right" | "bottom" | "left";
export type Align = "start" | "center" | "end";

export interface UseAnchorPositionOptions {
  anchorRef: React.RefObject<HTMLElement | null>;
  floatingRef: React.RefObject<HTMLElement | null>;
  enabled: boolean;
  side?: Side;
  align?: Align;
  /** Gap between anchor and panel, along the main axis. */
  sideOffset?: number;
  /** Nudge along the cross axis. */
  alignOffset?: number;
  /** Keep-out margin from the viewport edge. */
  collisionPadding?: number;
  /** Flip to the opposite side when the preferred one does not fit. */
  flip?: boolean;
  /** Slide along the cross axis to stay on screen. */
  shift?: boolean;
  /** Expose the anchor's width as --hos-anchor-width (select menus). */
  matchAnchorWidth?: boolean;
}

const OPPOSITE: Record<Side, Side> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

/**
 * Positions a floating panel against an anchor element.
 *
 * A deliberately small alternative to a full positioning library: absolute
 * placement, collision flip, cross-axis shift, arrow offset. It writes results
 * as CSS custom properties on the floating element rather than as inline
 * geometry, so stylesheets stay in control of how the panel actually renders:
 *
 *   --hos-arrow-x / --hos-arrow-y   arrow offset within the panel
 *   --hos-anchor-width              anchor's width, for width-matched menus
 *   --hos-available-height          space left before the viewport edge
 *   --hos-transform-origin          so open/close animations scale from the anchor
 *
 * The panel must be `position: fixed` — placement is computed in viewport
 * coordinates, which is what makes it immune to ancestor overflow and
 * transforms.
 */
export function useAnchorPosition({
  anchorRef,
  floatingRef,
  enabled,
  side = "bottom",
  align = "center",
  sideOffset = 6,
  alignOffset = 0,
  collisionPadding = 8,
  flip = true,
  shift = true,
  matchAnchorWidth = false,
}: UseAnchorPositionOptions): { side: Side; align: Align } {
  const [resolved, setResolved] = React.useState<{ side: Side; align: Align }>({
    side,
    align,
  });

  // Read options from a ref inside `update` so the callback identity stays
  // stable and the listener set below is registered exactly once.
  const optionsRef = React.useRef({
    side,
    align,
    sideOffset,
    alignOffset,
    collisionPadding,
    flip,
    shift,
    matchAnchorWidth,
  });
  optionsRef.current = {
    side,
    align,
    sideOffset,
    alignOffset,
    collisionPadding,
    flip,
    shift,
    matchAnchorWidth,
  };

  const update = React.useCallback(() => {
    const anchor = anchorRef.current;
    const floating = floatingRef.current;
    if (!anchor || !floating) return;

    const opts = optionsRef.current;
    const win = ownerWindow(floating);
    const viewportWidth = win.document.documentElement.clientWidth;
    const viewportHeight = win.document.documentElement.clientHeight;

    const anchorRect = anchor.getBoundingClientRect();
    // offsetWidth/Height rather than the bounding rect: the panel is usually
    // mid enter-animation with a scale() applied, and the rect would report the
    // animated size, causing it to visibly drift as the animation settles.
    const floatWidth = floating.offsetWidth;
    const floatHeight = floating.offsetHeight;

    const pad = opts.collisionPadding;

    const space: Record<Side, number> = {
      top: anchorRect.top - pad,
      bottom: viewportHeight - anchorRect.bottom - pad,
      left: anchorRect.left - pad,
      right: viewportWidth - anchorRect.right - pad,
    };

    let finalSide = opts.side;
    const isVertical = (s: Side) => s === "top" || s === "bottom";
    const needed =
      (isVertical(finalSide) ? floatHeight : floatWidth) + opts.sideOffset;

    if (opts.flip && space[finalSide] < needed) {
      const opposite = OPPOSITE[finalSide];
      if (space[opposite] > space[finalSide]) finalSide = opposite;
    }

    const vertical = isVertical(finalSide);

    // Main axis.
    let x: number;
    let y: number;
    if (finalSide === "top") {
      y = anchorRect.top - floatHeight - opts.sideOffset;
      x = 0;
    } else if (finalSide === "bottom") {
      y = anchorRect.bottom + opts.sideOffset;
      x = 0;
    } else if (finalSide === "left") {
      x = anchorRect.left - floatWidth - opts.sideOffset;
      y = 0;
    } else {
      x = anchorRect.right + opts.sideOffset;
      y = 0;
    }

    // Cross axis.
    const crossSize = vertical ? floatWidth : floatHeight;
    const anchorStart = vertical ? anchorRect.left : anchorRect.top;
    const anchorSize = vertical ? anchorRect.width : anchorRect.height;

    let cross: number;
    if (opts.align === "start") {
      cross = anchorStart + opts.alignOffset;
    } else if (opts.align === "end") {
      cross = anchorStart + anchorSize - crossSize - opts.alignOffset;
    } else {
      cross = anchorStart + anchorSize / 2 - crossSize / 2 + opts.alignOffset;
    }

    if (opts.shift) {
      const limit = vertical ? viewportWidth : viewportHeight;
      cross = Math.max(pad, Math.min(cross, limit - crossSize - pad));
    }

    if (vertical) x = cross;
    else y = cross;

    // Last resort: if the panel is taller/wider than the space on either side,
    // clamp it into the viewport rather than letting it hang off the edge.
    if (vertical) {
      y = Math.max(pad, Math.min(y, viewportHeight - floatHeight - pad));
    } else {
      x = Math.max(pad, Math.min(x, viewportWidth - floatWidth - pad));
    }

    // Round to whole device pixels — half-pixel offsets make 1px borders and
    // small text render blurry.
    const dpr = win.devicePixelRatio || 1;
    const snap = (value: number) => Math.round(value * dpr) / dpr;

    floating.style.position = "fixed";
    floating.style.top = "0";
    floating.style.left = "0";
    floating.style.transform = `translate3d(${snap(x)}px, ${snap(y)}px, 0)`;

    // Arrow: centre it on the anchor, but keep it inside the panel's corners.
    const anchorCentre = anchorStart + anchorSize / 2;
    const arrowInset = 12;
    const arrowPos = Math.max(
      arrowInset,
      Math.min(anchorCentre - cross, crossSize - arrowInset),
    );
    floating.style.setProperty(
      vertical ? "--hos-arrow-x" : "--hos-arrow-y",
      `${snap(arrowPos)}px`,
    );

    const availableHeight = vertical
      ? finalSide === "bottom"
        ? viewportHeight - anchorRect.bottom - opts.sideOffset - pad
        : anchorRect.top - opts.sideOffset - pad
      : viewportHeight - 2 * pad;
    floating.style.setProperty(
      "--hos-available-height",
      `${Math.max(0, Math.floor(availableHeight))}px`,
    );

    if (opts.matchAnchorWidth) {
      floating.style.setProperty("--hos-anchor-width", `${anchorRect.width}px`);
    }

    // Scale/fade animations should grow from the edge nearest the anchor.
    const originX = vertical ? `${snap(arrowPos)}px` : finalSide === "left" ? "100%" : "0";
    const originY = vertical
      ? finalSide === "top"
        ? "100%"
        : "0"
      : `${snap(arrowPos)}px`;
    floating.style.setProperty("--hos-transform-origin", `${originX} ${originY}`);

    setResolved((prev) =>
      prev.side === finalSide && prev.align === opts.align
        ? prev
        : { side: finalSide, align: opts.align },
    );
  }, [anchorRef, floatingRef]);

  useIsomorphicLayoutEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    let frame = 0;
    let waitFrame = 0;
    let teardown: (() => void) | undefined;

    /**
     * The panel may not exist yet.
     *
     * `Portal` defers its mount to an effect so the server and the first client
     * render agree. That means the floating node appears one commit *after*
     * `enabled` flips true — and since none of this effect's dependencies
     * change when it does, bailing out here used to be permanent: the panel
     * rendered at `position: static` in the corner of the page and never
     * recovered. Every overlay built on this hook was affected.
     *
     * So instead of giving up, wait for the node.
     */
    const start = () => {
      if (cancelled) return;

      const anchor = anchorRef.current;
      const floating = floatingRef.current;
      if (!anchor || !floating) {
        waitFrame = requestAnimationFrame(start);
        return;
      }

      update();

      const win = ownerWindow(floating);
      const schedule = () => {
        // Scroll fires far faster than the display refreshes; collapsing to one
        // recalculation per frame keeps dragging a scrollbar smooth.
        if (frame) return;
        frame = win.requestAnimationFrame(() => {
          frame = 0;
          update();
        });
      };

      // `true` catches scrolling in every ancestor, not just the window.
      win.addEventListener("scroll", schedule, true);
      win.addEventListener("resize", schedule);

      const observer = new ResizeObserver(schedule);
      observer.observe(anchor);
      observer.observe(floating);

      teardown = () => {
        if (frame) win.cancelAnimationFrame(frame);
        win.removeEventListener("scroll", schedule, true);
        win.removeEventListener("resize", schedule);
        observer.disconnect();
      };
    };

    start();

    return () => {
      cancelled = true;
      if (waitFrame) cancelAnimationFrame(waitFrame);
      teardown?.();
    };
  }, [enabled, update, anchorRef, floatingRef]);

  /**
   * Re-place the panel before every paint, not only when the effect above first
   * catches it.
   *
   * `Portal` mounts its children in a *later* commit than the one that enables
   * this hook, and none of that effect's dependencies change when it does — so
   * the panel's first placement came from the `requestAnimationFrame` fallback,
   * one frame after the browser had already painted it. That paint showed the
   * panel at its static position: unsized, at the bottom of the document, from
   * where it then jumped into place. Every overlay in the library flashed like
   * that on open.
   *
   * A layout effect with no dependency array runs on the commit that mounts the
   * panel, before that paint, so the first frame it is visible is a frame in
   * which it is already positioned. Placement is a rect read and a few style
   * writes, and the components that use this re-render rarely while open.
   */
  useIsomorphicLayoutEffect(() => {
    if (enabled) update();
  });

  return resolved;
}

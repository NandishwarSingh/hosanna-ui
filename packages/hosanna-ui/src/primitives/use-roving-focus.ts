"use client";

import * as React from "react";
import { activeElement, ownerDocument } from "../lib/dom";

export type Orientation = "horizontal" | "vertical" | "both";

export interface UseRovingFocusOptions {
  containerRef: React.RefObject<HTMLElement | null>;
  /** Which arrow keys move focus. Menus are vertical, tabs usually horizontal. */
  orientation?: Orientation;
  /** Wrap from last to first. */
  loop?: boolean;
  /** Jump to an item by typing its label. Menus and selects want this. */
  typeahead?: boolean;
  /** Overridable so a component can scope to its own items. */
  itemSelector?: string;
  /**
   * Move focus to the item under the pointer.
   *
   * Menus and listboxes need this. Without it the mouse lights one row through
   * `:hover` while the keyboard's focus lights another, and the user sees two
   * highlighted rows at once — one following the cursor, one left behind.
   * Tab strips and toolbars do not want it: there, hovering a tab is not the
   * same act as selecting it.
   */
  focusOnHover?: boolean;
  /** Called with the item that received focus. */
  onFocusItem?: (item: HTMLElement, index: number) => void;
}

// Matches on the attribute's presence, not on the string "true". Components
// render `data-disabled={disabled || undefined}`, which emits an *empty*
// attribute — so a `="true"` test never excluded anything, and the arrows
// stepped onto disabled items that cannot take focus.
const DEFAULT_ITEM_SELECTOR = "[data-hos-item]:not([data-disabled])";

/**
 * Arrow-key navigation over a group of items.
 *
 * "Roving" refers to the tabindex pattern behind it: exactly one item in the
 * group is tabbable at a time, so Tab moves *past* the whole group rather than
 * through every item in it, and the arrows move within. Components own the
 * `tabIndex` values; this hook owns the key handling and focus movement.
 */
export function useRovingFocus({
  containerRef,
  orientation = "vertical",
  loop = true,
  typeahead = false,
  itemSelector = DEFAULT_ITEM_SELECTOR,
  focusOnHover = false,
  onFocusItem,
}: UseRovingFocusOptions): {
  onKeyDown: (event: React.KeyboardEvent) => void;
  onMouseDown: (event: React.MouseEvent) => void;
  onPointerMove: (event: React.PointerEvent) => void;
  focusItemAt: (index: number) => void;
  getItems: () => HTMLElement[];
} {
  const searchRef = React.useRef("");
  const searchTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(
    () => () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    },
    [],
  );

  const getItems = React.useCallback((): HTMLElement[] => {
    const container = containerRef.current;
    if (!container) return [];
    return Array.from(container.querySelectorAll<HTMLElement>(itemSelector));
  }, [containerRef, itemSelector]);

  const focusItemAt = React.useCallback(
    (index: number) => {
      const items = getItems();
      if (items.length === 0) return;
      const clamped = Math.max(0, Math.min(index, items.length - 1));
      const item = items[clamped];
      if (!item) return;
      item.focus({ preventScroll: true });
      // Keep the focused item visible in a scrolling menu without yanking the
      // whole page around.
      item.scrollIntoView({ block: "nearest", inline: "nearest" });
      onFocusItem?.(item, clamped);
    },
    [getItems, onFocusItem],
  );

  const move = React.useCallback(
    (delta: number) => {
      const items = getItems();
      if (items.length === 0) return;

      const doc = ownerDocument(containerRef.current);
      const current = activeElement(doc);
      const currentIndex = current ? items.indexOf(current as HTMLElement) : -1;

      let next = currentIndex + delta;
      if (currentIndex === -1) next = delta > 0 ? 0 : items.length - 1;

      if (next < 0) next = loop ? items.length - 1 : 0;
      if (next >= items.length) next = loop ? 0 : items.length - 1;

      focusItemAt(next);
    },
    [containerRef, focusItemAt, getItems, loop],
  );

  const runTypeahead = React.useCallback(
    (char: string) => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
      searchRef.current += char.toLowerCase();
      searchTimerRef.current = setTimeout(() => {
        searchRef.current = "";
      }, 500);

      const items = getItems();
      const query = searchRef.current;
      const doc = ownerDocument(containerRef.current);
      const currentIndex = items.indexOf(activeElement(doc) as HTMLElement);

      // Start searching after the current item so repeated presses of the same
      // letter cycle through every match instead of sticking on the first.
      const ordered = [
        ...items.slice(currentIndex + 1),
        ...items.slice(0, currentIndex + 1),
      ];

      const match = ordered.find((item) => {
        const label =
          item.dataset.hosLabel ?? item.textContent?.trim().toLowerCase() ?? "";
        return label.toLowerCase().startsWith(query);
      });

      if (match) {
        match.focus({ preventScroll: true });
        match.scrollIntoView({ block: "nearest" });
      }
    },
    [containerRef, getItems],
  );

  const onKeyDown = React.useCallback(
    (event: React.KeyboardEvent) => {
      if (event.defaultPrevented) return;

      const vertical = orientation === "vertical" || orientation === "both";
      const horizontal = orientation === "horizontal" || orientation === "both";

      // In RTL, Left/Right must swap so "next" still means "forward in reading
      // order" rather than "further right on screen".
      const rtl =
        containerRef.current !== null &&
        getComputedStyle(containerRef.current).direction === "rtl";
      const forwardKey = rtl ? "ArrowLeft" : "ArrowRight";
      const backwardKey = rtl ? "ArrowRight" : "ArrowLeft";

      switch (event.key) {
        case "ArrowDown":
          if (!vertical) return;
          event.preventDefault();
          move(1);
          return;
        case "ArrowUp":
          if (!vertical) return;
          event.preventDefault();
          move(-1);
          return;
        case forwardKey:
          if (!horizontal) return;
          event.preventDefault();
          move(1);
          return;
        case backwardKey:
          if (!horizontal) return;
          event.preventDefault();
          move(-1);
          return;
        case "Home":
          event.preventDefault();
          focusItemAt(0);
          return;
        case "End":
          event.preventDefault();
          focusItemAt(getItems().length - 1);
          return;
        default:
          break;
      }

      if (
        typeahead &&
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        /\S/.test(event.key)
      ) {
        event.preventDefault();
        runTypeahead(event.key);
      }
    },
    [containerRef, focusItemAt, getItems, move, orientation, runTypeahead, typeahead],
  );

  /**
   * For the container, alongside `onKeyDown`.
   *
   * Everything in a group that is not an item — a heading, a separator, the
   * container's own padding — is unfocusable, so the browser answers a
   * mousedown on it by moving focus to `<body>`. The highlight vanishes from
   * under the pointer and the arrows and typeahead stop working for the rest
   * of the interaction, with nothing on screen explaining why. Holding focus
   * where it is costs one `preventDefault` and does not affect the click.
   */
  const onMouseDown = React.useCallback(
    (event: React.MouseEvent) => {
      if ((event.target as HTMLElement | null)?.closest(itemSelector)) return;
      event.preventDefault();
    },
    [itemSelector],
  );

  /**
   * For the container, when `focusOnHover` is set.
   *
   * Focus *is* the highlight, so the pointer has to carry it. Otherwise the
   * two diverge the moment either one moves — hover lights the row under the
   * cursor, focus keeps lighting the row the keyboard left behind — and the
   * list shows two active rows at once.
   */
  const onPointerMove = React.useCallback(
    (event: React.PointerEvent) => {
      if (!focusOnHover) return;
      // Touch reports a move at the start of a tap. Taking focus on that would
      // fight the tap that follows, and there is no hover to mirror anyway.
      if (event.pointerType === "touch") return;

      const item = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        itemSelector,
      );
      // Headings, separators and disabled rows are not items: leave the
      // highlight where it is rather than blanking it as the pointer crosses.
      if (!item) return;
      if (item === activeElement(ownerDocument(item))) return;
      item.focus({ preventScroll: true });
    },
    [focusOnHover, itemSelector],
  );

  // Memoised, not a fresh object literal: every function above is already
  // stable, and rebuilding the wrapper each render would throw that away for
  // any caller that lists the returned value in an effect's dependencies —
  // turning "focus an item when the list opens" into "on every render".
  return React.useMemo(
    () => ({ onKeyDown, onMouseDown, onPointerMove, focusItemAt, getItems }),
    [onKeyDown, onMouseDown, onPointerMove, focusItemAt, getItems],
  );
}

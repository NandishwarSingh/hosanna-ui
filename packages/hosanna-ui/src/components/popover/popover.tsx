"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { useControllableState } from "../../lib/use-controllable-state";
import { Portal } from "../../primitives/portal";
import { Slot } from "../../primitives/slot";
import {
  useAnchorPosition,
  type Align,
  type Side,
} from "../../primitives/use-anchor-position";
import { useDismissable } from "../../primitives/use-dismissable";
import { useFocusTrap } from "../../primitives/use-focus-trap";
import { usePresence } from "../../primitives/use-presence";

export interface PopoverProps {
  /** The element the popover anchors to. Must accept a ref and props. */
  trigger: React.ReactElement;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: Side;
  align?: Align;
  sideOffset?: number;
  alignOffset?: number;
  showArrow?: boolean;
  /**
   * Trap focus inside while open. Correct for a popover containing a form;
   * leave off for one that is purely informational.
   */
  trapFocus?: boolean;
  /** Accessible name for the popover surface. */
  label?: string;
  className?: string;
}

/**
 * A non-modal panel anchored to a trigger.
 *
 * The trigger is part of the layer for dismissal purposes — without that, a
 * click on an open popover's own trigger would be seen as an outside click,
 * closing it on pointerdown, and the trigger's click handler would immediately
 * reopen it. The panel appears to flicker and never closes.
 */
export function Popover({
  trigger,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  side = "bottom",
  align = "center",
  sideOffset = 8,
  alignOffset = 0,
  showArrow = false,
  trapFocus = true,
  label,
  className,
}: PopoverProps) {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const triggerRef = React.useRef<HTMLElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const contentId = React.useId();

  const { isPresent, ref: presenceRef } = usePresence(isOpen);

  const resolved = useAnchorPosition({
    anchorRef: triggerRef,
    floatingRef: contentRef,
    enabled: isPresent,
    side,
    align,
    sideOffset,
    alignOffset,
  });

  // Order matters, and Dialog and Drawer call them this way round for the same
  // reason: both hooks push onto the shared layer stack, and each acts only
  // while its own layer is the top one. Called the other way round the trap's
  // layer lands on top of the dismissable's, `isTopLayer` is never true for the
  // dismissable, and the popover cannot be closed by Escape or by clicking
  // outside it — only by pressing its trigger again.
  useFocusTrap({
    enabled: isPresent && trapFocus,
    containerRef: contentRef,
    returnFocusRef: triggerRef,
  });

  useDismissable({
    enabled: isPresent,
    onDismiss: () => setOpen(false),
    refs: [triggerRef, contentRef],
  });

  const state = isOpen ? "open" : "closed";

  return (
    <>
      <Slot
        ref={triggerRef}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? contentId : undefined}
        onClick={() => setOpen((previous) => !previous)}
      >
        {trigger}
      </Slot>

      {isPresent && (
        <Portal>
          <div
            ref={(node) => {
              contentRef.current = node;
              presenceRef(node);
            }}
            id={contentId}
            role="dialog"
            aria-label={label}
            className={cx("hos-popover", className)}
            data-state={state}
            data-side={resolved.side}
            data-align={resolved.align}
            tabIndex={-1}
          >
            {showArrow && <span className="hos-popover__arrow" aria-hidden="true" />}
            {children}
          </div>
        </Portal>
      )}
    </>
  );
}

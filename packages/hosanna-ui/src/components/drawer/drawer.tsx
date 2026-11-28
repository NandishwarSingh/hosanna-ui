"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { useControllableState } from "../../lib/use-controllable-state";
import { Portal } from "../../primitives/portal";
import { useDismissable } from "../../primitives/use-dismissable";
import { useFocusTrap } from "../../primitives/use-focus-trap";
import { usePresence } from "../../primitives/use-presence";
import { useScrollLock } from "../../primitives/use-scroll-lock";
import { IconButton } from "../icon-button/icon-button";

export interface DrawerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Which edge it slides from. */
  side?: "left" | "right" | "top" | "bottom";
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "full";
  hideCloseButton?: boolean;
  dismissible?: boolean;
  /**
   * Leave the page interactive behind the drawer. Turns off the focus trap,
   * the scroll lock and the backdrop — for an inspector panel the user works
   * alongside, rather than a modal task.
   */
  modal?: boolean;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  className?: string;
}

/**
 * A panel anchored to one edge of the viewport.
 *
 * Modal by default, with the same three obligations as `Dialog`. Set
 * `modal={false}` for a non-blocking side panel — and when you do, the page
 * behind stays fully usable, which is the entire point.
 */
export function Drawer({
  open,
  defaultOpen = false,
  onOpenChange,
  side = "right",
  title,
  description,
  children,
  footer,
  size = "md",
  hideCloseButton,
  dismissible = true,
  modal = true,
  initialFocusRef,
  className,
}: DrawerProps) {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const panelRef = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const descriptionId = React.useId();

  const { isPresent, ref: presenceRef } = usePresence(isOpen);

  useScrollLock(isPresent && modal);

  useFocusTrap({
    enabled: isPresent && modal,
    containerRef: panelRef,
    initialFocusRef,
  });

  useDismissable({
    enabled: isPresent,
    onDismiss: () => setOpen(false),
    refs: [panelRef],
    closeOnEscape: dismissible,
    // Non-modal drawers have no backdrop to catch the click, so the layer
    // handles outside pointers itself.
    closeOnOutsidePointer: dismissible && !modal,
  });

  if (!isPresent) return null;

  const state = isOpen ? "open" : "closed";

  return (
    <Portal>
      <div
        className="hos-drawer__layer"
        data-state={state}
        data-side={side}
        data-modal={modal || undefined}
      >
        {modal && (
          <div
            className="hos-drawer__backdrop"
            data-state={state}
            aria-hidden="true"
            onClick={() => {
              if (dismissible) setOpen(false);
            }}
          />
        )}

        <div
          ref={(node) => {
            panelRef.current = node;
            presenceRef(node);
          }}
          role="dialog"
          aria-modal={modal}
          aria-labelledby={titleId}
          aria-describedby={description ? descriptionId : undefined}
          className={cx("hos-drawer", className)}
          data-state={state}
          data-side={side}
          data-size={size}
          tabIndex={-1}
        >
          <div className="hos-drawer__header">
            <div className="hos-drawer__heading">
              <h2 className="hos-drawer__title" id={titleId}>
                {title}
              </h2>
              {description && (
                <p className="hos-drawer__description" id={descriptionId}>
                  {description}
                </p>
              )}
            </div>

            {!hideCloseButton && (
              <IconButton
                className="hos-drawer__close"
                variant="ghost"
                size="sm"
                label="Close panel"
                onClick={() => setOpen(false)}
                icon={
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M4 4l8 8M12 4l-8 8"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                }
              />
            )}
          </div>

          {children && <div className="hos-drawer__body">{children}</div>}
          {footer && <div className="hos-drawer__footer">{footer}</div>}
        </div>
      </div>
    </Portal>
  );
}

"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { useControllableState } from "../../lib/use-controllable-state";
import { Portal } from "../../primitives/portal";
import { useDismissable } from "../../primitives/use-dismissable";
import { useFocusTrap } from "../../primitives/use-focus-trap";
import { usePresence } from "../../primitives/use-presence";
import { useScrollLock } from "../../primitives/use-scroll-lock";
import { Button } from "../button/button";
import { IconButton } from "../icon-button/icon-button";

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Accessible name. Required — a dialog with no name is unidentifiable. */
  title: React.ReactNode;
  /** Supporting text, wired to aria-describedby. */
  description?: React.ReactNode;
  children?: React.ReactNode;
  /** Buttons for the footer. Primary action last, matching platform order. */
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  /** Suppress the close button — only for flows the user must complete. */
  hideCloseButton?: boolean;
  /** Block Escape and outside-click. Use sparingly and never without a reason. */
  dismissible?: boolean;
  /** Focus this on open instead of the first tabbable element. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  className?: string;
}

/**
 * A modal dialog.
 *
 * Modal means three things, all handled here: focus is trapped inside, the page
 * behind cannot be scrolled, and the content behind is inert to pointer input.
 * A "modal" missing any of those traps keyboard users behind a visual barrier
 * they cannot get past.
 */
export function Dialog({
  open,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "md",
  hideCloseButton,
  dismissible = true,
  initialFocusRef,
  className,
}: DialogProps) {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const panelRef = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const descriptionId = React.useId();

  const { isPresent, ref: presenceRef } = usePresence(isOpen);

  useScrollLock(isPresent);

  useFocusTrap({
    enabled: isPresent,
    containerRef: panelRef,
    initialFocusRef,
  });

  useDismissable({
    enabled: isPresent,
    onDismiss: () => setOpen(false),
    refs: [panelRef],
    closeOnEscape: dismissible,
    // The backdrop handles outside clicks itself, so that a pointerdown that
    // began inside the panel and ended on the backdrop (a drag-select that
    // overshoots) does not count as clicking away.
    closeOnOutsidePointer: false,
  });

  if (!isPresent) return null;

  const state = isOpen ? "open" : "closed";

  return (
    <Portal>
      <div className="hos-dialog__layer" data-state={state}>
        <div
          className="hos-dialog__backdrop"
          data-state={state}
          // Presentational: the panel already owns the dialog semantics.
          aria-hidden="true"
          onClick={() => {
            if (dismissible) setOpen(false);
          }}
        />

        <div
          ref={(node) => {
            panelRef.current = node;
            presenceRef(node);
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descriptionId : undefined}
          className={cx("hos-dialog", className)}
          data-state={state}
          data-size={size}
          // Focusable so the trap has somewhere to put focus when the dialog
          // contains no interactive elements at all.
          tabIndex={-1}
        >
          <div className="hos-dialog__header">
            <div className="hos-dialog__heading">
              <h2 className="hos-dialog__title" id={titleId}>
                {title}
              </h2>
              {description && (
                <p className="hos-dialog__description" id={descriptionId}>
                  {description}
                </p>
              )}
            </div>

            {!hideCloseButton && (
              <IconButton
                className="hos-dialog__close"
                variant="ghost"
                size="sm"
                label="Close dialog"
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

          {children && <div className="hos-dialog__body">{children}</div>}
          {footer && <div className="hos-dialog__footer">{footer}</div>}
        </div>
      </div>
    </Portal>
  );
}

export interface ConfirmDialogProps
  extends Omit<DialogProps, "footer" | "children"> {
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
  /** Styles the confirm button as destructive. */
  destructive?: boolean;
  children?: React.ReactNode;
}

/**
 * A dialog asking the user to confirm one action.
 *
 * Focus starts on Cancel rather than Confirm: for a destructive action, the
 * default should be the safe one, so a stray Enter cannot delete anything.
 */
export function ConfirmDialog({
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  destructive = false,
  onOpenChange,
  children,
  ...props
}: ConfirmDialogProps) {
  const cancelRef = React.useRef<HTMLButtonElement>(null);
  const [pending, setPending] = React.useState(false);

  const close = () => onOpenChange?.(false);

  const handleConfirm = async () => {
    try {
      setPending(true);
      await onConfirm();
      close();
    } finally {
      // Runs even if onConfirm rejects, so the dialog cannot get stuck in a
      // permanently pending state after a failed request.
      setPending(false);
    }
  };

  return (
    <Dialog
      {...props}
      size={props.size ?? "sm"}
      onOpenChange={onOpenChange}
      initialFocusRef={cancelRef as React.RefObject<HTMLElement | null>}
      footer={
        <>
          <Button
            ref={cancelRef}
            variant="secondary"
            disabled={pending}
            onClick={() => {
              onCancel?.();
              close();
            }}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "danger" : "primary"}
            loading={pending}
            onClick={handleConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
    </Dialog>
  );
}

"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { Portal } from "../../primitives/portal";
import { usePresence } from "../../primitives/use-presence";
import { IconButton } from "../icon-button/icon-button";

export type ToastTone = "neutral" | "success" | "warning" | "danger" | "info";

export interface ToastOptions {
  title: React.ReactNode;
  description?: React.ReactNode;
  tone?: ToastTone;
  /** Milliseconds before auto-dismiss. `0` keeps it until dismissed. */
  duration?: number;
  action?: { label: string; onClick: () => void };
  /** Supply your own to replace an existing toast instead of stacking one. */
  id?: string;
}

interface ToastRecord extends ToastOptions {
  id: string;
  open: boolean;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export interface ToastProviderProps {
  children: React.ReactNode;
  position?: ToastPosition;
  /** Oldest toasts are dropped past this many. */
  max?: number;
  defaultDuration?: number;
}

/**
 * Transient feedback about something that just happened.
 *
 * The viewport is a single `aria-live` region that exists from mount, rather
 * than one created per toast: a live region inserted at the same moment as its
 * content is frequently never announced, which is the most common reason
 * hand-rolled toasts are silent to screen readers.
 *
 * Never put information here that the user must act on — toasts vanish, cannot
 * be recalled, and are easy to miss. Use an Alert or a Dialog for that.
 */
export function ToastProvider({
  children,
  position = "bottom-right",
  max = 4,
  defaultDuration = 5000,
}: ToastProviderProps) {
  const [toasts, setToasts] = React.useState<ToastRecord[]>([]);
  const counter = React.useRef(0);

  const dismiss = React.useCallback((id: string) => {
    // Flip `open` rather than removing: the exit animation needs the node to
    // still be mounted. usePresence removes it once the animation ends.
    setToasts((current) =>
      current.map((item) => (item.id === id ? { ...item, open: false } : item)),
    );
  }, []);

  const remove = React.useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = React.useCallback(
    (options: ToastOptions) => {
      const id = options.id ?? `hos-toast-${++counter.current}`;
      setToasts((current) => {
        const next = current.filter((item) => item.id !== id);
        next.push({ ...options, id, open: true });
        // Drop the oldest rather than the newest: the most recent message is
        // the one describing what the user just did.
        return next.slice(-max);
      });
      return id;
    },
    [max],
  );

  const dismissAll = React.useCallback(() => {
    setToasts((current) => current.map((item) => ({ ...item, open: false })));
  }, []);

  const context = React.useMemo<ToastContextValue>(
    () => ({ toast, dismiss, dismissAll }),
    [toast, dismiss, dismissAll],
  );

  const isTop = position.startsWith("top");

  return (
    <ToastContext.Provider value={context}>
      {children}
      <Portal>
        <div
          className="hos-toast__viewport"
          data-position={position}
          // The region is present from mount and never re-created, so additions
          // to it are reliably announced.
          role="region"
          aria-label="Notifications"
          tabIndex={-1}
        >
          {/* Two regions: `polite` waits for a pause, `assertive` interrupts.
              A toast cannot switch between them after mount, so each lives in
              the region matching its urgency. */}
          <div aria-live="polite" aria-atomic="false" className="hos-toast__live">
            {toasts
              .filter((item) => item.tone !== "danger")
              .map((item) => (
                <Toast
                  key={item.id}
                  record={item}
                  isTop={isTop}
                  defaultDuration={defaultDuration}
                  onDismiss={dismiss}
                  onRemove={remove}
                />
              ))}
          </div>

          <div aria-live="assertive" aria-atomic="false" className="hos-toast__live">
            {toasts
              .filter((item) => item.tone === "danger")
              .map((item) => (
                <Toast
                  key={item.id}
                  record={item}
                  isTop={isTop}
                  defaultDuration={defaultDuration}
                  onDismiss={dismiss}
                  onRemove={remove}
                />
              ))}
          </div>
        </div>
      </Portal>
    </ToastContext.Provider>
  );
}

interface ToastItemProps {
  record: ToastRecord;
  isTop: boolean;
  defaultDuration: number;
  onDismiss: (id: string) => void;
  onRemove: (id: string) => void;
}

function Toast({ record, isTop, defaultDuration, onDismiss, onRemove }: ToastItemProps) {
  const { isPresent, ref: presenceRef } = usePresence(record.open);
  const [paused, setPaused] = React.useState(false);
  const duration = record.duration ?? defaultDuration;

  React.useEffect(() => {
    if (!isPresent) onRemove(record.id);
  }, [isPresent, record.id, onRemove]);

  React.useEffect(() => {
    if (!record.open || duration <= 0 || paused) return;
    const timer = setTimeout(() => onDismiss(record.id), duration);
    return () => clearTimeout(timer);
    // Restarting on `paused` means hovering resets the countdown, giving the
    // user the full duration again once they move away.
  }, [record.open, record.id, duration, paused, onDismiss]);

  if (!isPresent) return null;

  return (
    <div
      ref={presenceRef}
      className="hos-toast"
      data-state={record.open ? "open" : "closed"}
      data-tone={record.tone ?? "neutral"}
      data-side={isTop ? "top" : "bottom"}
      // Pausing on hover and on focus: a keyboard user tabbing to the action
      // button needs the toast to stay put just as much as a mouse user does.
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="hos-toast__content">
        <p className="hos-toast__title">{record.title}</p>
        {record.description && (
          <p className="hos-toast__description">{record.description}</p>
        )}
      </div>

      {record.action && (
        <button
          type="button"
          className="hos-toast__action"
          onClick={() => {
            record.action?.onClick();
            onDismiss(record.id);
          }}
        >
          {record.action.label}
        </button>
      )}

      <IconButton
        className="hos-toast__close"
        variant="ghost"
        size="sm"
        label="Dismiss notification"
        onClick={() => onDismiss(record.id)}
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
    </div>
  );
}

/**
 * Access the toast queue.
 *
 * Throws when there is no `<ToastProvider>` above it — silently doing nothing
 * would mean a feature that works locally and drops messages in production.
 */
export function useToast(): ToastContextValue {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error("useToast() requires a <ToastProvider> ancestor.");
  }
  return context;
}

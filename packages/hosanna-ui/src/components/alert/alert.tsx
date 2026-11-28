"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { IconButton } from "../icon-button/icon-button";

export type AlertTone = "info" | "success" | "warning" | "danger" | "neutral";

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  tone?: AlertTone;
  title?: React.ReactNode;
  /** Replaces the default tone icon. Pass `null` to remove it. */
  icon?: React.ReactNode | null;
  /** Renders a dismiss button. */
  onDismiss?: () => void;
  /** Buttons or links. Keep to one or two. */
  actions?: React.ReactNode;
  variant?: "subtle" | "outline";
}

/**
 * An inline message about the state of the page or a piece of it.
 *
 * `danger` and `warning` get `role="alert"`, which interrupts a screen reader
 * immediately; everything else gets `role="status"`, which waits for a natural
 * pause. Marking every message as an alert trains users to ignore all of them.
 *
 * For transient feedback about something the user just did, use a Toast.
 */
export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    tone = "info",
    title,
    icon,
    onDismiss,
    actions,
    variant = "subtle",
    className,
    children,
    ...props
  },
  ref,
) {
  const urgent = tone === "danger" || tone === "warning";

  return (
    <div
      ref={ref}
      role={urgent ? "alert" : "status"}
      aria-live={urgent ? "assertive" : "polite"}
      className={cx("hos-alert", className)}
      data-tone={tone}
      data-variant={variant}
      {...props}
    >
      {icon !== null && (
        <span className="hos-alert__icon" aria-hidden="true">
          {icon ?? <AlertIcon tone={tone} />}
        </span>
      )}

      <div className="hos-alert__content">
        {title && <p className="hos-alert__title">{title}</p>}
        {children && <div className="hos-alert__body">{children}</div>}
        {actions && <div className="hos-alert__actions">{actions}</div>}
      </div>

      {onDismiss && (
        <IconButton
          className="hos-alert__dismiss"
          variant="ghost"
          size="sm"
          label="Dismiss"
          onClick={onDismiss}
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
  );
});

function AlertIcon({ tone }: { tone: AlertTone }) {
  if (tone === "success") {
    return (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M5 8.5l2 2 4-4.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (tone === "warning") {
    return (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M8 2.2L15 14H1L8 2.2z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M8 6.5v3.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="8" cy="11.8" r="0.9" fill="currentColor" />
      </svg>
    );
  }

  if (tone === "danger") {
    return (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 4.5v4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="8" cy="11.2" r="0.95" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 7.2v4.3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="8" cy="4.7" r="0.95" fill="currentColor" />
    </svg>
  );
}

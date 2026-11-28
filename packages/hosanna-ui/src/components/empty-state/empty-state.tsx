"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { Button } from "../button/button";

export interface EmptyStateProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** What is missing, in the user's terms — not "No data". */
  title: React.ReactNode;
  /** Why it is empty, and what to do about it. */
  description?: React.ReactNode;
  icon?: React.ReactNode;
  /** The action that resolves the emptiness. */
  action?: { label: string; onClick: () => void } | React.ReactNode;
  secondaryAction?: { label: string; onClick: () => void } | React.ReactNode;
  size?: "sm" | "md";
}

function renderAction(
  action: EmptyStateProps["action"],
  variant: "primary" | "ghost",
): React.ReactNode {
  if (!action) return null;
  if (React.isValidElement(action)) return action;
  const config = action as { label: string; onClick: () => void };
  return (
    <Button variant={variant} onClick={config.onClick}>
      {config.label}
    </Button>
  );
}

/**
 * The state a collection is in before it has anything in it.
 *
 * Worth designing properly: it is the first thing every new user sees, and it
 * is the only screen that gets to explain what the feature is for.
 */
export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  function EmptyState(
    { title, description, icon, action, secondaryAction, size = "md", className, children, ...props },
    ref,
  ) {
    return (
      <div
        ref={ref}
        className={cx("hos-empty-state", className)}
        data-size={size}
        {...props}
      >
        {icon && (
          <div className="hos-empty-state__icon" aria-hidden="true">
            {icon}
          </div>
        )}

        <div className="hos-empty-state__text">
          <p className="hos-empty-state__title">{title}</p>
          {description && (
            <p className="hos-empty-state__description">{description}</p>
          )}
        </div>

        {children}

        {(action || secondaryAction) && (
          <div className="hos-empty-state__actions">
            {renderAction(action, "primary")}
            {renderAction(secondaryAction, "ghost")}
          </div>
        )}
      </div>
    );
  },
);

export interface ErrorStateProps extends Omit<EmptyStateProps, "action"> {
  /** Shown in a details block — for a request id or error code, not a stack. */
  detail?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

/**
 * A failed load, presented as something the user can act on.
 *
 * `detail` is for an error code or request id that support can trace. Never put
 * raw exception text, SQL, or a stack trace here — it tells the user nothing
 * and leaks the shape of the system.
 */
export const ErrorState = React.forwardRef<HTMLDivElement, ErrorStateProps>(
  function ErrorState(
    {
      title = "Something went wrong",
      description,
      detail,
      onRetry,
      retryLabel = "Try again",
      icon,
      className,
      ...props
    },
    ref,
  ) {
    return (
      <EmptyState
        ref={ref}
        className={cx("hos-error-state", className)}
        title={title}
        description={description}
        icon={icon ?? <AlertIcon />}
        // Errors are announced: the user did not choose to arrive here.
        role="alert"
        action={
          onRetry ? (
            <Button variant="secondary" onClick={onRetry}>
              {retryLabel}
            </Button>
          ) : undefined
        }
        {...props}
      >
        {detail && <code className="hos-error-state__detail">{detail}</code>}
      </EmptyState>
    );
  },
);

function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 8v5M12 16.5v.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

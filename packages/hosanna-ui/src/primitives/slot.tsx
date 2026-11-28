"use client";

import * as React from "react";
import { composeRefs } from "../lib/compose-refs";
import { cx } from "../lib/cx";

export interface SlotProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
}

/**
 * Renders its props onto its single child instead of emitting a wrapper.
 *
 * Powers `asChild` across the library: `<Button asChild><Link/></Button>` gives
 * a real anchor with the button's styling, keyboard behaviour and ARIA, instead
 * of an anchor nested inside a button — which is invalid HTML and breaks
 * activation semantics.
 */
export const Slot = React.forwardRef<HTMLElement, SlotProps>(
  function Slot(props, forwardedRef) {
    const { children, ...slotProps } = props;

    if (!React.isValidElement(children)) {
      if (process.env.NODE_ENV !== "production" && children != null) {
        console.error(
          "[hosanna-ui] `asChild` expects exactly one React element child. " +
            "Received: " +
            typeof children,
        );
      }
      return null;
    }

    const childProps = children.props as Record<string, unknown>;
    const childRef = (children as unknown as { ref?: React.Ref<HTMLElement> }).ref;

    return React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
      ...mergeProps(slotProps as Record<string, unknown>, childProps),
      ref: forwardedRef ? composeRefs(forwardedRef, childRef) : childRef,
    });
  },
);

/**
 * Child props win on plain values; handlers are chained (slot first, then
 * child) so a consumer's own onClick still runs alongside the library's.
 */
function mergeProps(
  slotProps: Record<string, unknown>,
  childProps: Record<string, unknown>,
): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...slotProps, ...childProps };

  for (const key of Object.keys(slotProps)) {
    const slotValue = slotProps[key];
    const childValue = childProps[key];
    const isHandler = /^on[A-Z]/.test(key);

    if (isHandler) {
      if (typeof slotValue === "function" && typeof childValue === "function") {
        merged[key] = (...args: unknown[]) => {
          (childValue as (...a: unknown[]) => void)(...args);
          (slotValue as (...a: unknown[]) => void)(...args);
        };
      } else if (typeof slotValue === "function") {
        merged[key] = slotValue;
      }
    } else if (key === "style") {
      merged[key] = {
        ...(slotValue as React.CSSProperties),
        ...(childValue as React.CSSProperties),
      };
    } else if (key === "className") {
      merged[key] = cx(slotValue as string, childValue as string);
    }
  }

  return merged;
}

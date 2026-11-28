"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { canUseDOM } from "../lib/dom";

export interface PortalProps {
  children: React.ReactNode;
  /** Defaults to `document.body`. */
  container?: Element | null;
  /** Render in place instead of portalling — useful inside an existing layer. */
  disabled?: boolean;
}

/**
 * Renders children into another part of the DOM tree.
 *
 * Overlays portal to `document.body` so they escape ancestor `overflow: hidden`
 * and stacking contexts — a `transform` or `filter` anywhere above them would
 * otherwise trap a `position: fixed` panel inside that ancestor's box.
 *
 * Mounting is deferred to an effect so the server and the first client render
 * agree (both emit nothing), avoiding a hydration mismatch.
 */
export function Portal({ children, container, disabled }: PortalProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  if (disabled) return <>{children}</>;
  if (!mounted || !canUseDOM) return null;

  return createPortal(children, container ?? document.body);
}

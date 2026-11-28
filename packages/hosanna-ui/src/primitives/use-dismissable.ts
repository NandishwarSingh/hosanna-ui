"use client";

import * as React from "react";
import { contains, ownerDocument } from "../lib/dom";
import { useEventCallback } from "../lib/use-event-callback";
import { isTopLayer, pushLayer, removeLayer } from "./layer-stack";

export interface UseDismissableOptions {
  enabled: boolean;
  onDismiss: () => void;
  /**
   * Everything that counts as "inside". Always include the trigger as well as
   * the panel — otherwise clicking an open popover's trigger dismisses on
   * pointerdown and the trigger's own click handler immediately reopens it.
   */
  refs: Array<React.RefObject<HTMLElement | null>>;
  closeOnEscape?: boolean;
  closeOnOutsidePointer?: boolean;
  closeOnFocusOutside?: boolean;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onPointerDownOutside?: (event: PointerEvent) => void;
}

/**
 * Escape-to-close and click-outside-to-close, layered correctly.
 *
 * Both behaviours check the shared layer stack first, so a menu opened inside a
 * dialog closes only the menu; a second Escape then closes the dialog.
 *
 * A component that also traps focus must call `useFocusTrap` *before* this
 * hook. Layers are pushed in effect order, which is hook-call order, and this
 * one only acts while its layer is on top — so a trap registered afterwards
 * buries it and silently kills both Escape and click-outside.
 */
export function useDismissable({
  enabled,
  onDismiss,
  refs,
  closeOnEscape = true,
  closeOnOutsidePointer = true,
  closeOnFocusOutside = false,
  onEscapeKeyDown,
  onPointerDownOutside,
}: UseDismissableOptions): void {
  const dismiss = useEventCallback(onDismiss);
  const handleEscapeKeyDown = useEventCallback(onEscapeKeyDown);
  const handlePointerDownOutside = useEventCallback(onPointerDownOutside);

  // Snapshot the ref array each render so the listeners (registered once) read
  // the current set without re-subscribing.
  const refsRef = React.useRef(refs);
  refsRef.current = refs;

  const layerId = React.useMemo(() => Symbol("hos-layer"), []);

  React.useEffect(() => {
    if (!enabled) return;
    pushLayer(layerId);
    return () => removeLayer(layerId);
  }, [enabled, layerId]);

  React.useEffect(() => {
    if (!enabled) return;

    const doc = ownerDocument(refsRef.current[0]?.current);

    const isInside = (target: Node | null) =>
      refsRef.current.some((ref) => contains(ref.current, target));

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (!isTopLayer(layerId)) return;
      handleEscapeKeyDown(event);
      if (event.defaultPrevented) return;
      if (!closeOnEscape) return;
      // Stop the same keypress from also reaching layers underneath.
      event.stopPropagation();
      dismiss();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!closeOnOutsidePointer) return;
      if (!isTopLayer(layerId)) return;
      if (isInside(event.target as Node)) return;

      // Right- and middle-click open the native context menu or paste on
      // Linux; neither should be read as "the user clicked away".
      if (event.pointerType === "mouse" && event.button !== 0) return;

      handlePointerDownOutside(event);
      if (event.defaultPrevented) return;
      dismiss();
    };

    const onFocusIn = (event: FocusEvent) => {
      if (!closeOnFocusOutside) return;
      if (!isTopLayer(layerId)) return;
      if (isInside(event.target as Node)) return;
      dismiss();
    };

    // Capture phase: application code that calls stopPropagation on bubbling
    // clicks must not be able to strand an overlay open.
    doc.addEventListener("keydown", onKeyDown, true);
    doc.addEventListener("pointerdown", onPointerDown, true);
    doc.addEventListener("focusin", onFocusIn, true);

    return () => {
      doc.removeEventListener("keydown", onKeyDown, true);
      doc.removeEventListener("pointerdown", onPointerDown, true);
      doc.removeEventListener("focusin", onFocusIn, true);
    };
  }, [
    enabled,
    layerId,
    closeOnEscape,
    closeOnOutsidePointer,
    closeOnFocusOutside,
    dismiss,
    handleEscapeKeyDown,
    handlePointerDownOutside,
  ]);
}

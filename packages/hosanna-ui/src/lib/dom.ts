export const canUseDOM = typeof document !== "undefined";

/**
 * The document a node actually lives in — not necessarily the global one when
 * the app renders into an iframe or a popped-out window.
 */
export function ownerDocument(node: Node | null | undefined): Document {
  return node?.ownerDocument ?? document;
}

export function ownerWindow(node: Node | null | undefined): Window {
  return ownerDocument(node).defaultView ?? window;
}

/** True when `node` is inside `container`, crossing open shadow boundaries. */
export function contains(
  container: Node | null | undefined,
  node: Node | null | undefined,
): boolean {
  if (!container || !node) return false;
  if (container.contains(node)) return true;

  let current: Node | null = node;
  while (current) {
    if (current === container) return true;
    const root = current.getRootNode?.();
    current = root instanceof ShadowRoot ? root.host : null;
  }
  return false;
}

/**
 * The deepest active element, following open shadow roots.
 *
 * `document.activeElement` stops at a shadow host, which would make a focus
 * trap think focus had left the layer when it merely entered a web component.
 */
export function activeElement(doc: Document = document): HTMLElement | null {
  let active = doc.activeElement as HTMLElement | null;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement as HTMLElement;
  }
  return active;
}

/**
 * Focus-order queries.
 *
 * The distinction that matters everywhere else in the library:
 *   - *focusable*  — can receive focus programmatically (includes tabindex="-1")
 *   - *tabbable*   — reachable with the Tab key (tabindex >= 0)
 * A focus trap cycles tabbables; initial focus targets a focusable.
 */

const CANDIDATE_SELECTOR = [
  "a[href]",
  "area[href]",
  "input:not([type='hidden'])",
  "select",
  "textarea",
  "button",
  "iframe",
  "object",
  "embed",
  "audio[controls]",
  "video[controls]",
  "summary",
  "[contenteditable]:not([contenteditable='false'])",
  "[tabindex]",
].join(",");

function isDisabled(element: HTMLElement): boolean {
  if (element.hasAttribute("disabled")) return true;
  if (element.getAttribute("aria-disabled") === "true") return true;
  // `inert` removes a whole subtree from the a11y and focus trees.
  return element.closest("[inert]") !== null;
}

function isHidden(element: HTMLElement): boolean {
  // `checkVisibility` covers display:none, visibility, content-visibility and
  // the `hidden` attribute in one call; the offsetParent test is the fallback
  // for engines that predate it.
  if (typeof element.checkVisibility === "function") {
    return !element.checkVisibility({
      checkOpacity: false,
      checkVisibilityCSS: true,
    });
  }
  return element.offsetParent === null && getComputedStyle(element).position !== "fixed";
}

export function isFocusable(element: HTMLElement): boolean {
  if (!element.matches(CANDIDATE_SELECTOR)) return false;
  if (isDisabled(element)) return false;
  return !isHidden(element);
}

export function isTabbable(element: HTMLElement): boolean {
  if (!isFocusable(element)) return false;
  return (element.tabIndex ?? -1) >= 0;
}

/** All Tab-reachable descendants, in DOM order. */
export function getTabbable(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  const nodes = Array.from(
    container.querySelectorAll<HTMLElement>(CANDIDATE_SELECTOR),
  );
  if (isTabbable(container)) nodes.unshift(container);
  return nodes.filter(isTabbable);
}

/**
 * First element worth focusing when a layer opens.
 *
 * Prefers an explicit `[data-hos-autofocus]` opt-in, then the first tabbable,
 * then the container itself — which is why every overlay root carries
 * `tabIndex={-1}`. Focus must land *somewhere* inside the layer, otherwise it
 * stays on the trigger behind a modal and Tab escapes immediately.
 */
export function getInitialFocus(container: HTMLElement | null): HTMLElement | null {
  if (!container) return null;
  const explicit = container.querySelector<HTMLElement>("[data-hos-autofocus]");
  if (explicit && isFocusable(explicit)) return explicit;
  return getTabbable(container)[0] ?? container;
}

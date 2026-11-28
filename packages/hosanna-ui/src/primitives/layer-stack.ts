/**
 * A module-level stack of open dismissable layers.
 *
 * Escape and outside-pointer must only ever close the *topmost* layer. Without
 * a shared stack, a popover opened from inside a dialog would close both at
 * once (each listener fires independently), which is the classic hand-rolled
 * overlay bug. Every layer registers here on mount and asks `isTopLayer` before
 * acting on a global event.
 */

export type LayerId = symbol;

const stack: LayerId[] = [];

export function pushLayer(id: LayerId): void {
  const existing = stack.indexOf(id);
  if (existing !== -1) stack.splice(existing, 1);
  stack.push(id);
}

export function removeLayer(id: LayerId): void {
  const index = stack.indexOf(id);
  if (index !== -1) stack.splice(index, 1);
}

export function isTopLayer(id: LayerId): boolean {
  return stack.length > 0 && stack[stack.length - 1] === id;
}

export function layerCount(): number {
  return stack.length;
}

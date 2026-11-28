export type ClassValue =
  | string
  | number
  | null
  | undefined
  | false
  | ClassValue[];

/**
 * Joins class names, skipping falsy values.
 *
 * Returns `undefined` rather than `""` when nothing survives, so React omits
 * the attribute entirely instead of emitting `class=""` into the markup.
 */
export function cx(...inputs: ClassValue[]): string | undefined {
  let out = "";
  for (const input of inputs) {
    if (!input && input !== 0) continue;
    const part = Array.isArray(input) ? cx(...input) : String(input);
    if (!part) continue;
    out = out ? `${out} ${part}` : part;
  }
  return out || undefined;
}

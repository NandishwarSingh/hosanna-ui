/**
 * Resolves a spacing prop to a CSS length.
 *
 * A number is read as a step on the 4px scale (`2` -> `var(--hos-space-2)`),
 * which keeps layout props on the grid by default. A string passes through
 * untouched as an escape hatch for the genuine one-offs.
 */
export function space(value: number | string | undefined): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string") return value;
  // Token names cannot contain a dot: --hos-space-1-5, not --hos-space-1.5
  return `var(--hos-space-${String(value).replace(".", "-")})`;
}

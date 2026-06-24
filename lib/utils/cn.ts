/**
 * Combines class names, filtering out falsy values.
 *
 * @param classes - Class name strings or falsy values to combine.
 * @returns A single space-separated class name string.
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

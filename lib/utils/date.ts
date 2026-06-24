import { format } from "date-fns";

/**
 * Formats an ISO 8601 timestamp into a short 24-hour `HH:mm` label.
 *
 * @param iso - ISO 8601 timestamp string.
 * @returns The time formatted as `HH:mm`.
 */
export function formatTime(iso: string): string {
  return format(new Date(iso), "HH:mm");
}

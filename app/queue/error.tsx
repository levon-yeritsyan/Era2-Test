"use client";

/**
 * Error boundary for the Queue route segment.
 *
 * @param error - The error that was thrown.
 * @param reset - Callback to re-render the segment and retry.
 */
export default function QueueError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-era-bg">
      <p className="text-destructive text-sm">{error.message}</p>
      <button onClick={reset} className="text-era-accent text-sm underline">
        Try again
      </button>
    </div>
  );
}

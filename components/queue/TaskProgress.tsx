type TaskProgressProps = {
  value: number;
};

/**
 * Thin progress bar for in-progress tasks.
 *
 * @param value - Completion percent (0–100).
 */
export default function TaskProgress({ value }: TaskProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className="h-[5px] w-full overflow-hidden rounded-full bg-era-bg-3">
      {/* Width is data-driven, so it must be an inline style. */}
      <div
        className="h-full rounded-full bg-era-accent"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

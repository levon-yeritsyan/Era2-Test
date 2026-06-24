/**
 * Suspense fallback shown while the Queue page data is loading.
 */
export default function QueueLoading() {
  return (
    <div className="flex flex-1 items-center justify-center bg-era-bg">
      <span className="text-era-fg-mute text-sm">Loading...</span>
    </div>
  );
}

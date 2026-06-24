/**
 * Suspense fallback shown while the Chat page data is loading.
 */
export default function ChatLoading() {
  return (
    <div className="flex flex-1 items-center justify-center bg-era-bg">
      <span className="text-era-fg-mute text-sm">Loading...</span>
    </div>
  );
}

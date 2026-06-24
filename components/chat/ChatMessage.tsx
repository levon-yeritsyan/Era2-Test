import { cn } from "@/lib/utils/cn";
import { formatTime } from "@/lib/utils/date";

type ChatMessageProps = {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

/**
 * Single chat message with mirrored bubbles: the user bubble uses a warm accent
 * fill with a right-side tail; the assistant bubble uses a bordered card with a
 * left-side tail.
 *
 * @param role - Message sender role.
 * @param content - Message text (newlines preserved).
 * @param createdAt - ISO timestamp; shown as HH:mm.
 */
export default function ChatMessage({
  role,
  content,
  createdAt,
}: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <div className={cn("flex flex-col", isUser ? "items-end" : "items-start")}>
      <div
        className={cn(
          "whitespace-pre-line px-4 py-3 text-base leading-[150%] text-era-fg",
          isUser
            ? "max-w-[85%] rounded-[18px_18px_6px_18px] bg-era-accent/15 md:max-w-[440px]"
            : "max-w-[90%] rounded-[18px_18px_18px_6px] border border-form-border bg-card md:max-w-[560px]",
        )}
      >
        {content}
      </div>
      <span className="mt-1 text-xs text-era-fg-low">
        {formatTime(createdAt)}
      </span>
    </div>
  );
}

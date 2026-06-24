"use client";

import { useEffect, useRef } from "react";
import ChatMessageItem from "@/components/chat/ChatMessage";
import ModelSelect from "@/components/chat/ModelSelect";
import type { ChatMessage } from "@/types";

type ChatAreaProps = {
  messages: ChatMessage[];
  modelId: string;
  onModelChange: (id: string) => void;
};

/**
 * Scrollable chat history: a centered model selector on top and a centered
 * column of messages. Auto-scrolls to the newest message.
 *
 * @param messages - The conversation messages, oldest first.
 * @param modelId - Selected model id.
 * @param onModelChange - Invoked when the model changes.
 */
export default function ChatArea({
  messages,
  modelId,
  onModelChange,
}: ChatAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-4 md:px-6">
      <ModelSelect
        value={modelId}
        onChange={onModelChange}
        variant="pill"
        direction="down"
        className="mx-auto"
      />
      <div className="mx-auto flex w-full max-w-[780px] flex-col gap-4">
        {messages.map((message) => (
          <ChatMessageItem
            key={message.id}
            role={message.role}
            content={message.content}
            createdAt={message.createdAt}
          />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

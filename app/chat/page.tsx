"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Header from "@/components/layout/Header";
import ChatArea from "@/components/chat/ChatArea";
import ComposerTabs from "@/components/chat/ComposerTabs";
import InputCard from "@/components/chat/InputCard";
import StatusBar from "@/components/chat/StatusBar";
import type { ChatMessage, ComposerTab } from "@/types";
import { MOCK_MESSAGES, MOCK_TASKS, MOCK_MODELS } from "@/lib/mockData";

const STORAGE_KEY = "era2-chat-messages";

/** Runtime type guard for messages restored from sessionStorage. */
function isChatMessageArray(value: unknown): value is ChatMessage[] {
  return (
    Array.isArray(value) &&
    value.every((item): item is ChatMessage => {
      if (typeof item !== "object" || item === null) return false;
      const m = item as Record<string, unknown>;
      return (
        typeof m.id === "string" &&
        typeof m.content === "string" &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.createdAt === "string"
      );
    })
  );
}

/**
 * Chat page — model selector, message history, a task-fed status indicator, and
 * a tabbed composer. Sending appends the message and a delayed auto-reply, both
 * persisted to sessionStorage for the session.
 */
export default function ChatPage() {
  const t = useTranslations("chat");

  const [tab, setTab] = useState<ComposerTab>("text");
  const [input, setInput] = useState("");
  const [modelId, setModelId] = useState(MOCK_MODELS[0].id);
  const [web, setWeb] = useState(false);
  const [think, setThink] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_MESSAGES);

  // Hydrate persisted messages after mount (keeps SSR output stable).
  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (!stored) return;
    try {
      const parsed: unknown = JSON.parse(stored);
      if (isChatMessageArray(parsed)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate persisted chat after mount
        setMessages(parsed);
      }
    } catch {
      // ignore malformed storage
    }
  }, []);

  // Persist the conversation whenever it changes.
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // storage may be unavailable; ignore
    }
  }, [messages]);

  const handleSubmit = () => {
    const text = input.trim();
    if (text.length === 0) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    window.setTimeout(() => {
      const reply: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: t("autoReply"),
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, reply]);
    }, 500);
  };

  return (
    <main className="relative flex h-dvh flex-col bg-era-bg">
      <Header />
      <ChatArea
        messages={messages}
        modelId={modelId}
        onModelChange={setModelId}
      />
      <StatusBar tasks={MOCK_TASKS} />
      <section className="flex flex-col items-center px-4 pb-4 pt-1 md:px-6">
        <div className="flex w-full max-w-[780px] flex-col gap-2">
          <ComposerTabs active={tab} onChange={setTab} />
          <InputCard
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            modelId={modelId}
            onModelChange={setModelId}
            web={web}
            onToggleWeb={() => setWeb((value) => !value)}
            think={think}
            onToggleThink={() => setThink((value) => !value)}
          />
        </div>
      </section>
    </main>
  );
}

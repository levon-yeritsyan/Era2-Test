import type { Task, ChatMessage, Model, User } from "@/types";

/** Models selectable in the chat composer. The first entry is the default. */
export const MOCK_MODELS: Model[] = [
  { id: "gpt-5-2", name: "GPT-5.2", provider: "ChatGPT", cost: 6 },
  { id: "gpt-5-mini", name: "GPT-5 mini", provider: "ChatGPT", cost: 2 },
  { id: "claude-4-8", name: "Claude 4.8", provider: "Anthropic", cost: 8 },
  { id: "gemini-3", name: "Gemini 3", provider: "Google", cost: 5 },
];

/** The signed-in account shown in the header and account menu. */
export const MOCK_USER: User = {
  name: "Анна Смирнова",
  email: "anna@era2.ai",
  initial: "A",
};

/** Sample tasks used to populate the Queue page. */
export const MOCK_TASKS: Task[] = [
  {
    id: "1",
    title: "Неоновый киберпанк-город под дождём",
    status: "processing",
    type: "image",
    model: "Midjourney v6",
    meta: "≈ 30 сек · 80 cr",
    progress: 64,
    createdAt: "2026-06-24T12:00:00",
  },
  {
    id: "2",
    title: "Дрон-облёт горного озера на рассвете",
    status: "processing",
    type: "video",
    model: "Kling 3.0",
    meta: "≈ 2 мин · 150 cr",
    progress: 28,
    createdAt: "2026-06-24T11:58:00",
  },
  {
    id: "3",
    title: "Сценарий рекламного ролика для кофейни",
    status: "queued",
    type: "text",
    model: "GPT-4o",
    meta: "позиция 3 · 6 cr",
    createdAt: "2026-06-24T11:55:00",
  },
  {
    id: "4",
    title: "Минималистичный логотип кофейни",
    status: "done",
    type: "image",
    model: "Flux",
    meta: "за 12 сек · 80 cr",
    createdAt: "2026-06-24T11:50:00",
  },
  {
    id: "5",
    title: "Озвучка приветствия мужским голосом",
    status: "error",
    type: "audio",
    model: "ElevenLabs",
    meta: "недостаточно кредитов",
    createdAt: "2026-06-24T11:42:00",
  },
  {
    id: "6",
    title: "Постер ретро-футуризм",
    status: "cancelled",
    type: "image",
    model: "Seedream",
    meta: "отменено вручную",
    createdAt: "2026-06-24T11:30:00",
  },
];

/** Sample chat messages used to populate the Chat page. */
export const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    role: "user",
    content: "Придумай 5 идей для постов в Instagram о кофейне",
    createdAt: "2026-06-24T12:00:00",
  },
  {
    id: "m2",
    role: "assistant",
    content:
      "Конечно! Вот 5 идей для постов:\n1. Утренний ритуал — рецепт фирменного латте.\n2. Знакомство с бариста — короткое видео о команде.\n3. Сезонное меню — анонс тыквенного рафа.\n4. Отзывы гостей — карусель с цитатами.\n5. За кулисами — как обжаривают зёрна.",
    createdAt: "2026-06-24T12:00:20",
  },
];

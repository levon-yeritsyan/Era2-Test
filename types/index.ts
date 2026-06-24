/** Content type of a generation task (drives the thumbnail icon). */
export type TaskType = "image" | "video" | "text" | "audio";

/**
 * Current processing status of a task in the generation queue.
 */
export type TaskStatus =
  | "queued"
  | "processing"
  | "done"
  | "error"
  | "cancelled";

/**
 * Represents a single task in the generation queue.
 */
export type Task = {
  /** Unique identifier for the task. */
  id: string;
  /** Display title shown in the queue list. */
  title: string;
  /** Current processing status. */
  status: TaskStatus;
  /** Content type, used to pick the thumbnail icon. */
  type: TaskType;
  /** Generation model name, e.g. "Midjourney v6". */
  model: string;
  /** Secondary meta line after the model badge, e.g. "≈ 30 сек · 80 cr". */
  meta: string;
  /** Completion percent (0–100); present only for `processing`. */
  progress?: number;
  /** ISO 8601 timestamp of when the task was created. */
  createdAt: string;
};

/**
 * Chat message in the conversation history.
 */
export type ChatMessage = {
  /** Unique identifier for the message. */
  id: string;
  /** Message content. */
  content: string;
  /** Message sender role. */
  role: "user" | "assistant";
  /** ISO 8601 timestamp. */
  createdAt: string;
};

/**
 * Content type for the chat composer tabs.
 */
export type ComposerTab = "text" | "image" | "video" | "audio";

/** Mutating actions a task context menu can dispatch to the queue. */
export type TaskAction =
  | "retry"
  | "duplicate"
  | "promote"
  | "cancel"
  | "delete";

/**
 * A generation model selectable in the chat composer.
 */
export type Model = {
  /** Unique identifier. */
  id: string;
  /** Model name, e.g. "GPT-5.2". */
  name: string;
  /** Provider brand, e.g. "ChatGPT". */
  provider: string;
  /** Credit cost per generation. */
  cost: number;
};

/**
 * The signed-in account shown in the header and account menu.
 */
export type User = {
  /** Display name. */
  name: string;
  /** Email address. */
  email: string;
  /** Avatar initial. */
  initial: string;
};

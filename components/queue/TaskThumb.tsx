import {
  Contrast,
  Play,
  MessageSquare,
  Music,
  type LucideIcon,
} from "lucide-react";
import type { TaskType } from "@/types";

const TYPE_ICONS: Record<TaskType, LucideIcon> = {
  image: Contrast,
  video: Play,
  text: MessageSquare,
  audio: Music,
};

/**
 * 56×56 task preview tile: gradient background with a content-type icon.
 *
 * @param type - Task content type, selecting the icon.
 */
export default function TaskThumb({ type }: { type: TaskType }) {
  const Icon = TYPE_ICONS[type];

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-thumb bg-gradient-to-br from-era-accent-soft to-era-bg-2 text-era-accent-hi">
      <Icon size={22} strokeWidth={1.5} />
    </div>
  );
}

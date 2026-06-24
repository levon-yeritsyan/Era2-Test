"use client";

import { X, Download, RotateCcw, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useToast } from "@/components/providers/ToastProvider";
import TaskMenu from "@/components/queue/TaskMenu";
import { cn } from "@/lib/utils/cn";
import type { Task, TaskAction, TaskStatus } from "@/types";

type TaskActionsProps = {
  task: Task;
  onTaskAction: (action: TaskAction, id: string) => void;
  className?: string;
};

const PRIMARY: Partial<
  Record<TaskStatus, { icon: LucideIcon; key: string; action?: TaskAction }>
> = {
  processing: { icon: X, key: "cancel", action: "cancel" },
  done: { icon: Download, key: "download" },
  error: { icon: RotateCcw, key: "retry", action: "retry" },
  cancelled: { icon: RotateCcw, key: "retry", action: "retry" },
};

/**
 * Task action cluster: a status-specific primary button plus the «⋯» menu.
 *
 * @param task - The task these actions apply to.
 * @param onTaskAction - Dispatcher for queue-mutating actions.
 * @param className - Extra classes for the wrapper.
 */
export default function TaskActions({
  task,
  onTaskAction,
  className,
}: TaskActionsProps) {
  const t = useTranslations("queue");
  const tToast = useTranslations("queue.toast");
  const { showToast } = useToast();

  const primary = PRIMARY[task.status];
  const PrimaryIcon = primary?.icon;

  const handlePrimary = () => {
    if (primary?.action) {
      onTaskAction(primary.action, task.id);
    } else {
      showToast({ message: tToast("soon") });
    }
  };

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {primary && PrimaryIcon ? (
        <button
          type="button"
          aria-label={t(primary.key)}
          onClick={handlePrimary}
          className="flex h-8 w-8 items-center justify-center rounded-full text-era-fg-low transition-colors hover:bg-era-bg-2 hover:text-era-fg"
        >
          <PrimaryIcon size={18} strokeWidth={1.5} />
        </button>
      ) : null}
      <TaskMenu task={task} onTaskAction={onTaskAction} />
    </div>
  );
}

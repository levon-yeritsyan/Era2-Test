import Badge from "@/components/ui/Badge";
import TaskThumb from "@/components/queue/TaskThumb";
import TaskMeta from "@/components/queue/TaskMeta";
import TaskProgress from "@/components/queue/TaskProgress";
import TaskActions from "@/components/queue/TaskActions";
import { cn } from "@/lib/utils/cn";
import type { Task, TaskAction } from "@/types";

type TaskCardProps = {
  task: Task;
  onTaskAction: (action: TaskAction, id: string) => void;
};

/**
 * Single queue task. Vertical layout on mobile, horizontal on desktop,
 * sharing the same subcomponents.
 *
 * @param task - The task to render.
 * @param onTaskAction - Dispatcher for queue-mutating actions.
 */
export default function TaskCard({ task, onTaskAction }: TaskCardProps) {
  const { title, status, type, model, meta, progress } = task;
  const isProcessing = status === "processing";
  const borderClass = isProcessing ? "border-era-accent/35" : "border-era-line";
  const percent = isProcessing ? (
    <span className="text-sm font-medium text-era-accent-2">{progress}%</span>
  ) : null;

  return (
    <>
      {/* Mobile: vertical */}
      <div
        className={cn(
          "flex flex-col gap-3 rounded-task border bg-card p-3.5 md:hidden",
          borderClass,
        )}
      >
        <div className="flex items-start gap-3">
          <TaskThumb type={type} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="line-clamp-2 text-base font-medium leading-[140%] text-era-fg">
              {title}
            </span>
            <TaskMeta model={model} meta={meta} />
          </div>
        </div>
        {isProcessing ? <TaskProgress value={progress ?? 0} /> : null}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge status={status} />
            {percent}
          </div>
          <TaskActions task={task} onTaskAction={onTaskAction} />
        </div>
      </div>

      {/* Desktop: horizontal */}
      <div
        className={cn(
          "hidden rounded-task border bg-card px-4 py-[14px] md:flex md:items-center md:gap-4",
          borderClass,
        )}
      >
        <TaskThumb type={type} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="truncate text-base font-medium leading-[150%] text-era-fg">
            {title}
          </span>
          <TaskMeta model={model} meta={meta} />
          {isProcessing ? <TaskProgress value={progress ?? 0} /> : null}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Badge status={status} />
          {percent}
          <TaskActions task={task} onTaskAction={onTaskAction} />
        </div>
      </div>
    </>
  );
}

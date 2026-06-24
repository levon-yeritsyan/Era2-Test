import TaskCard from "@/components/queue/TaskCard";
import type { Task, TaskAction } from "@/types";

type TaskListProps = {
  tasks: Task[];
  onTaskAction: (action: TaskAction, id: string) => void;
};

/**
 * Vertical list of task cards.
 *
 * @param tasks - Tasks to render.
 * @param onTaskAction - Dispatcher passed to each card.
 */
export default function TaskList({ tasks, onTaskAction }: TaskListProps) {
  return (
    <div className="flex flex-col gap-2.5">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onTaskAction={onTaskAction} />
      ))}
    </div>
  );
}

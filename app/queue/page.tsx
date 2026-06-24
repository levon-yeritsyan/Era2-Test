"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import Header from "@/components/layout/Header";
import TitleRow from "@/components/queue/TitleRow";
import StatsBar from "@/components/queue/StatsBar";
import Toolbar, { type TaskFilter } from "@/components/queue/Toolbar";
import TaskList from "@/components/queue/TaskList";
import { useToast } from "@/components/providers/ToastProvider";
import { MOCK_TASKS } from "@/lib/mockData";
import type { Task, TaskAction } from "@/types";

/**
 * Queue page — generation queue with stats, filters, search, and rich task
 * cards whose context menus dispatch queue actions.
 */
export default function QueuePage() {
  const tToast = useTranslations("queue.toast");
  const { showToast } = useToast();

  const [filter, setFilter] = useState<TaskFilter>("all");
  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);

  const stats = useMemo(
    () => ({
      queued: tasks.filter((t) => t.status === "queued").length,
      processing: tasks.filter((t) => t.status === "processing").length,
      done: tasks.filter((t) => t.status === "done").length,
      error: tasks.filter((t) => t.status === "error").length,
    }),
    [tasks],
  );

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesFilter = filter === "all" || t.status === filter;
      const matchesQuery =
        query === "" || t.title.toLowerCase().includes(query);
      return matchesFilter && matchesQuery;
    });
  }, [tasks, filter, search]);

  const handleTaskAction = (action: TaskAction, id: string) => {
    if (action === "delete") {
      const index = tasks.findIndex((t) => t.id === id);
      if (index === -1) return;
      const removed = tasks[index];
      // Anchor the undo to the preceding task's id so it survives concurrent
      // queue changes between delete and undo (an index would drift).
      const prevId = index > 0 ? tasks[index - 1].id : null;
      setTasks((prev) => prev.filter((t) => t.id !== id));
      showToast({
        message: tToast("deleted"),
        actionLabel: tToast("undo"),
        onAction: () =>
          setTasks((prev) => {
            if (prev.some((t) => t.id === removed.id)) return prev;
            const neighborIndex =
              prevId === null ? -1 : prev.findIndex((t) => t.id === prevId);
            const insertAt =
              neighborIndex === -1 && prevId !== null
                ? prev.length // neighbor gone → append
                : neighborIndex + 1; // after neighbor, or 0 when it was first
            const next = [...prev];
            next.splice(insertAt, 0, removed);
            return next;
          }),
      });
      return;
    }

    setTasks((prev) => {
      const index = prev.findIndex((t) => t.id === id);
      if (index === -1) return prev;
      const target = prev[index];

      switch (action) {
        case "cancel": {
          const next = [...prev];
          next[index] = { ...target, status: "cancelled", progress: undefined };
          return next;
        }
        case "promote": {
          const next = prev.filter((t) => t.id !== id);
          next.unshift(target);
          return next;
        }
        case "retry":
        case "duplicate": {
          const copy: Task = {
            ...target,
            id: crypto.randomUUID(),
            status: "queued",
            progress: undefined,
          };
          return [copy, ...prev];
        }
        default:
          return prev;
      }
    });

    const messages: Record<Exclude<TaskAction, "delete">, string> = {
      cancel: tToast("cancelled"),
      retry: tToast("retried"),
      duplicate: tToast("duplicated"),
      promote: tToast("promoted"),
    };
    showToast({ message: messages[action] });
  };

  const handleClearDone = () =>
    setTasks((prev) => prev.filter((t) => t.status !== "done"));

  return (
    <main className="flex flex-1 flex-col bg-era-bg">
      <Header onSearchChange={setSearch} />
      <section className="mx-auto flex w-full max-w-[1248px] flex-col gap-5 px-4 pb-12 pt-6 md:gap-6 md:px-8 md:py-10 lg:px-16">
        <TitleRow onClearDone={handleClearDone} />
        <StatsBar
          queued={stats.queued}
          processing={stats.processing}
          done={stats.done}
          error={stats.error}
        />
        <Toolbar activeFilter={filter} onFilterChange={setFilter} />
        <TaskList tasks={visibleTasks} onTaskAction={handleTaskAction} />
      </section>
    </main>
  );
}

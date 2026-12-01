import { Link } from "@tanstack/react-router";
import { Check, Circle } from "lucide-react";
import { adminCard } from "@/components/admin/adminStyles";
import { cn } from "@/lib/utils";

export interface SetupTask {
  id: string;
  label: string;
  description: string;
  to: string;
  done: boolean;
}

export function OverviewSetupCard({ tasks }: { tasks: SetupTask[] }) {
  const completed = tasks.filter((t) => t.done).length;
  const progress = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <div className={cn(adminCard, "p-5")}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[var(--admin-text)]">Get started</p>
          <p className="mt-0.5 text-xs text-[var(--admin-text-muted)]">
            {completed} of {tasks.length} complete
          </p>
        </div>
        <span className="text-sm font-semibold tabular-nums text-[var(--admin-primary)]">
          {progress}%
        </span>
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--admin-border-soft)]">
        <div
          className="h-full rounded-full bg-[var(--admin-primary)] transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ul className="mt-5 space-y-1">
        {tasks.map((task) => (
          <li key={task.id}>
            <Link
              to={task.to}
              className="flex items-start gap-3 rounded-lg px-2 py-2.5 transition hover:bg-[var(--admin-bg)]"
            >
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                  task.done
                    ? "bg-[var(--admin-primary)] text-white"
                    : "bg-white text-[#d1d5db] ring-1 ring-[var(--admin-border)]",
                )}
              >
                {task.done ? <Check size={11} strokeWidth={3} /> : <Circle size={10} />}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    "block text-sm font-medium",
                    task.done
                      ? "text-[var(--admin-text-muted)] line-through"
                      : "text-[var(--admin-text)]",
                  )}
                >
                  {task.label}
                </span>
                <span className="mt-0.5 block text-xs text-[var(--admin-text-faint)]">
                  {task.description}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

import { useState } from "react";
import { CheckCircle2, Circle, Plus, X, Clock } from "lucide-react";

interface Props {
  taskLimit?: number;
  onTaskComplete?: () => void;
}

interface Task {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  priority: "high" | "medium" | "low";
  done: boolean;
}

const PRIORITY_STYLES = {
  high: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30",
  medium: "text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/30",
  low: "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30",
};

function daysUntil(dateStr: string): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr);
  due.setHours(0, 0, 0, 0);
  const diff = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (diff < 0) return "Overdue";
  if (diff === 0) return "Due today";
  if (diff === 1) return "Due tomorrow";
  return `Due in ${diff}d`;
}

function addDays(d: Date, n: number): string {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r.toISOString().slice(0, 10);
}

const today = new Date();

const DEFAULT_TASKS: Task[] = [
  { id: "1", title: "Calculus Problem Set #5", subject: "Math", dueDate: addDays(today, 1), priority: "high", done: false },
  { id: "2", title: "Reading: Chapter 7-8", subject: "English", dueDate: addDays(today, 2), priority: "medium", done: false },
  { id: "3", title: "Lab Report Write-up", subject: "Chemistry", dueDate: addDays(today, 3), priority: "high", done: false },
  { id: "4", title: "History Essay Draft", subject: "History", dueDate: addDays(today, 5), priority: "medium", done: true },
  { id: "5", title: "CS Project Milestone 2", subject: "CS", dueDate: addDays(today, 7), priority: "low", done: false },
];

export default function TasksWidget({ taskLimit, onTaskComplete }: Props = {}) {
  const [tasks, setTasks] = useState<Task[]>(DEFAULT_TASKS);
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<"all" | "pending" | "done">("pending");
  const [newTask, setNewTask] = useState({ title: "", subject: "", dueDate: "", priority: "medium" as Task["priority"] });

  const toggleTask = (id: string) => {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === id);
      if (task && !task.done) onTaskComplete?.();
      return prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    });
  };

  const removeTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const addTask = () => {
    if (!newTask.title.trim()) return;
    const task: Task = {
      id: Date.now().toString(),
      title: newTask.title,
      subject: newTask.subject || "General",
      dueDate: newTask.dueDate || addDays(today, 7),
      priority: newTask.priority,
      done: false,
    };
    setTasks((prev) => [task, ...prev]);
    setNewTask({ title: "", subject: "", dueDate: "", priority: "medium" });
    setShowAdd(false);
  };

  const allFiltered = tasks.filter((t) => {
    if (filter === "pending") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  const filtered = taskLimit && filter === "pending"
    ? allFiltered.slice(0, taskLimit)
    : allFiltered;

  const pendingCount = tasks.filter((t) => !t.done).length;

  return (
    <div className="bg-card border border-card-border rounded-xl shadow-sm">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-base">Tasks</h3>
            {pendingCount > 0 && (
              <span className="bg-primary text-primary-foreground text-xs font-bold rounded-full px-2 py-0.5">
                {pendingCount}
              </span>
            )}
          </div>
          <button
            onClick={() => setShowAdd(!showAdd)}
            data-testid="button-add-task"
            className="flex items-center gap-1 text-xs text-primary font-medium hover:underline"
          >
            <Plus size={13} />
            Add task
          </button>
        </div>

        <div className="flex gap-1">
          {(["pending", "all", "done"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              data-testid={`button-filter-${f}`}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors capitalize ${
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {showAdd && (
        <div className="p-4 border-b border-border bg-muted/30 space-y-2">
          <input
            type="text"
            placeholder="Task title..."
            value={newTask.title}
            onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))}
            data-testid="input-task-title"
            className="w-full bg-card border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="Subject"
              value={newTask.subject}
              onChange={(e) => setNewTask((p) => ({ ...p, subject: e.target.value }))}
              data-testid="input-task-subject"
              className="bg-card border border-border rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              type="date"
              value={newTask.dueDate}
              onChange={(e) => setNewTask((p) => ({ ...p, dueDate: e.target.value }))}
              data-testid="input-task-due"
              className="bg-card border border-border rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <select
              value={newTask.priority}
              onChange={(e) => setNewTask((p) => ({ ...p, priority: e.target.value as Task["priority"] }))}
              data-testid="select-task-priority"
              className="bg-card border border-border rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={addTask}
              data-testid="button-save-task"
              className="flex-1 bg-primary text-primary-foreground text-sm rounded-md py-1.5 font-medium hover:opacity-90 transition-opacity"
            >
              Save
            </button>
            <button
              onClick={() => setShowAdd(false)}
              data-testid="button-cancel-task"
              className="flex-1 bg-muted text-muted-foreground text-sm rounded-md py-1.5 font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="divide-y divide-border">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground text-sm">
            {filter === "done" ? "No completed tasks yet" : "All caught up!"}
          </div>
        ) : (
          filtered.map((task) => (
            <div
              key={task.id}
              data-testid={`task-item-${task.id}`}
              className="flex items-start gap-3 p-3.5 hover:bg-muted/30 transition-colors group"
            >
              <button
                onClick={() => toggleTask(task.id)}
                data-testid={`button-toggle-task-${task.id}`}
                className="mt-0.5 shrink-0 text-primary transition-colors"
              >
                {task.done ? (
                  <CheckCircle2 size={18} className="text-primary" />
                ) : (
                  <Circle size={18} className="text-muted-foreground hover:text-primary" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-medium leading-tight ${
                    task.done ? "line-through text-muted-foreground" : ""
                  }`}
                >
                  {task.title}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-xs text-muted-foreground bg-muted rounded px-1.5 py-0.5">
                    {task.subject}
                  </span>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock size={11} />
                    <span>{daysUntil(task.dueDate)}</span>
                  </div>
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded font-medium capitalize ${PRIORITY_STYLES[task.priority]}`}
                  >
                    {task.priority}
                  </span>
                </div>
              </div>
              <button
                onClick={() => removeTask(task.id)}
                data-testid={`button-remove-task-${task.id}`}
                className="opacity-0 group-hover:opacity-60 hover:!opacity-100 transition-opacity"
              >
                <X size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

import { useState } from "react";
import { BookOpen, Clock, MapPin, Plus, X, Pencil, Check } from "lucide-react";

interface ClassSchedule {
  id: string;
  name: string;
  instructor: string;
  time: string;
  room: string;
  days: string;
  color: string;
  progress: number;
  grade?: string;
}

const COLOR_OPTIONS = [
  { value: "bg-violet-500", preview: "bg-violet-500" },
  { value: "bg-sky-500", preview: "bg-sky-500" },
  { value: "bg-emerald-500", preview: "bg-emerald-500" },
  { value: "bg-amber-500", preview: "bg-amber-500" },
  { value: "bg-rose-500", preview: "bg-rose-500" },
  { value: "bg-indigo-500", preview: "bg-indigo-500" },
  { value: "bg-teal-500", preview: "bg-teal-500" },
  { value: "bg-orange-500", preview: "bg-orange-500" },
];

const DEFAULT_CLASSES: ClassSchedule[] = [
  { id: "1", name: "Calculus III", instructor: "Dr. Johnson", time: "10:00 – 11:15 AM", room: "Math 204", days: "Mon / Wed / Fri", color: "bg-violet-500", progress: 68, grade: "A-" },
  { id: "2", name: "Data Structures", instructor: "Prof. Chen", time: "2:00 – 3:15 PM", room: "CS 101", days: "Tue / Thu", color: "bg-sky-500", progress: 54, grade: "B+" },
  { id: "3", name: "English Composition", instructor: "Ms. Thompson", time: "9:00 – 9:50 AM", room: "Hum 310", days: "Mon / Wed", color: "bg-emerald-500", progress: 40, grade: "A" },
  { id: "4", name: "General Chemistry", instructor: "Dr. Martinez", time: "1:00 – 2:50 PM", room: "Sci 210", days: "Tue / Thu", color: "bg-amber-500", progress: 72, grade: "B" },
];

const GRADE_COLORS: Record<string, string> = {
  "A+": "text-emerald-600 dark:text-emerald-400",
  "A": "text-emerald-600 dark:text-emerald-400",
  "A-": "text-emerald-600 dark:text-emerald-400",
  "B+": "text-blue-600 dark:text-blue-400",
  "B": "text-blue-600 dark:text-blue-400",
  "B-": "text-blue-600 dark:text-blue-400",
  "C+": "text-orange-600 dark:text-orange-400",
  "C": "text-orange-600 dark:text-orange-400",
};

const EMPTY_FORM = { name: "", instructor: "", time: "", room: "", days: "", color: "bg-violet-500", progress: "0", grade: "" };

export default function ClassesWidget() {
  const [classes, setClasses] = useState<ClassSchedule[]>(DEFAULT_CLASSES);
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editForm, setEditForm] = useState(EMPTY_FORM);

  const today = new Date().toLocaleDateString("en-US", { weekday: "long" }).slice(0, 3);
  const dayMap: Record<string, string[]> = { Mon: ["mon"], Tue: ["tue"], Wed: ["wed"], Thu: ["thu"], Fri: ["fri"], Sat: ["sat"], Sun: ["sun"] };
  const todayClasses = classes.filter((c) => dayMap[today]?.some((d) => c.days.toLowerCase().includes(d)));

  const addClass = () => {
    if (!form.name.trim()) return;
    const cls: ClassSchedule = {
      id: Date.now().toString(),
      name: form.name,
      instructor: form.instructor || "TBD",
      time: form.time || "TBD",
      room: form.room || "TBD",
      days: form.days || "TBD",
      color: form.color,
      progress: Math.min(100, Math.max(0, Number(form.progress) || 0)),
      grade: form.grade || undefined,
    };
    setClasses((prev) => [...prev, cls]);
    setForm(EMPTY_FORM);
    setShowAdd(false);
  };

  const startEdit = (cls: ClassSchedule) => {
    setEditId(cls.id);
    setEditForm({
      name: cls.name,
      instructor: cls.instructor,
      time: cls.time,
      room: cls.room,
      days: cls.days,
      color: cls.color,
      progress: String(cls.progress),
      grade: cls.grade || "",
    });
  };

  const saveEdit = () => {
    setClasses((prev) =>
      prev.map((c) =>
        c.id === editId
          ? {
              ...c,
              name: editForm.name,
              instructor: editForm.instructor,
              time: editForm.time,
              room: editForm.room,
              days: editForm.days,
              color: editForm.color,
              progress: Math.min(100, Math.max(0, Number(editForm.progress) || 0)),
              grade: editForm.grade || undefined,
            }
          : c
      )
    );
    setEditId(null);
  };

  const deleteClass = (id: string) => {
    setClasses((prev) => prev.filter((c) => c.id !== id));
    if (editId === id) setEditId(null);
  };

  return (
    <div className="bg-card border border-card-border rounded-xl shadow-sm">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen size={16} className="text-primary" />
            <h3 className="font-semibold text-base">My Courses</h3>
            {todayClasses.length > 0 && (
              <span className="text-xs text-muted-foreground">({todayClasses.length} today)</span>
            )}
          </div>
          <button
            onClick={() => { setShowAdd(!showAdd); setEditId(null); }}
            data-testid="button-add-course"
            className="flex items-center gap-1 text-xs text-primary font-medium hover:underline"
          >
            <Plus size={13} /> Add course
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="p-4 border-b border-border bg-muted/30 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Course name *" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              data-testid="input-course-name"
              className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring col-span-2" />
            <input placeholder="Instructor" value={form.instructor} onChange={(e) => setForm((p) => ({ ...p, instructor: e.target.value }))}
              className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <input placeholder="Room" value={form.room} onChange={(e) => setForm((p) => ({ ...p, room: e.target.value }))}
              className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <input placeholder="Time (e.g. 10:00 AM)" value={form.time} onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}
              className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <input placeholder="Days (e.g. Mon / Wed)" value={form.days} onChange={(e) => setForm((p) => ({ ...p, days: e.target.value }))}
              className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <input placeholder="Grade (e.g. A-)" value={form.grade} onChange={(e) => setForm((p) => ({ ...p, grade: e.target.value }))}
              className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <input type="number" placeholder="Progress %" min={0} max={100} value={form.progress} onChange={(e) => setForm((p) => ({ ...p, progress: e.target.value }))}
              className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="flex gap-1.5 items-center">
            <span className="text-xs text-muted-foreground mr-1">Color:</span>
            {COLOR_OPTIONS.map((c) => (
              <button key={c.value} onClick={() => setForm((p) => ({ ...p, color: c.value }))}
                className={`w-5 h-5 rounded-full ${c.preview} ${form.color === c.value ? "ring-2 ring-offset-1 ring-foreground" : ""}`} />
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={addClass} data-testid="button-save-course"
              className="flex-1 bg-primary text-primary-foreground text-sm rounded-lg py-1.5 font-medium hover:opacity-90">
              Add Course
            </button>
            <button onClick={() => setShowAdd(false)} className="flex-1 bg-muted text-muted-foreground text-sm rounded-lg py-1.5 font-medium">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="divide-y divide-border">
        {classes.length === 0 && (
          <div className="p-6 text-center text-sm text-muted-foreground">No courses yet. Add one above!</div>
        )}
        {classes.map((cls) => {
          const isToday = todayClasses.some((c) => c.id === cls.id);
          const isEditing = editId === cls.id;

          if (isEditing) {
            return (
              <div key={cls.id} className="p-4 bg-muted/20">
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <input value={editForm.name} onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))} placeholder="Course name"
                    className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring col-span-2" />
                  <input value={editForm.instructor} onChange={(e) => setEditForm((p) => ({ ...p, instructor: e.target.value }))} placeholder="Instructor"
                    className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  <input value={editForm.room} onChange={(e) => setEditForm((p) => ({ ...p, room: e.target.value }))} placeholder="Room"
                    className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  <input value={editForm.time} onChange={(e) => setEditForm((p) => ({ ...p, time: e.target.value }))} placeholder="Time"
                    className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  <input value={editForm.days} onChange={(e) => setEditForm((p) => ({ ...p, days: e.target.value }))} placeholder="Days"
                    className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  <input value={editForm.grade} onChange={(e) => setEditForm((p) => ({ ...p, grade: e.target.value }))} placeholder="Grade"
                    className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  <input type="number" value={editForm.progress} onChange={(e) => setEditForm((p) => ({ ...p, progress: e.target.value }))} placeholder="Progress %"
                    className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div className="flex gap-1.5 items-center mb-2">
                  <span className="text-xs text-muted-foreground mr-1">Color:</span>
                  {COLOR_OPTIONS.map((c) => (
                    <button key={c.value} onClick={() => setEditForm((p) => ({ ...p, color: c.value }))}
                      className={`w-5 h-5 rounded-full ${c.preview} ${editForm.color === c.value ? "ring-2 ring-offset-1 ring-foreground" : ""}`} />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={saveEdit} data-testid={`button-save-edit-course-${cls.id}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground text-sm rounded-lg font-medium hover:opacity-90">
                    <Check size={13} /> Save
                  </button>
                  <button onClick={() => setEditId(null)} className="px-3 py-1.5 bg-muted text-sm rounded-lg font-medium">
                    Cancel
                  </button>
                  <button onClick={() => deleteClass(cls.id)} data-testid={`button-delete-course-${cls.id}`}
                    className="ml-auto px-3 py-1.5 bg-destructive/10 text-destructive text-sm rounded-lg font-medium hover:bg-destructive/20">
                    Delete
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div key={cls.id} data-testid={`class-item-${cls.id}`}
              className={`p-4 transition-colors group ${isToday ? "bg-primary/5" : ""}`}>
              <div className="flex items-start gap-3">
                <div className={`w-1 self-stretch rounded-full ${cls.color} shrink-0`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm">{cls.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{cls.instructor}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {cls.grade && (
                        <span className={`text-base font-bold mr-1 ${GRADE_COLORS[cls.grade] || "text-foreground"}`}>
                          {cls.grade}
                        </span>
                      )}
                      <button onClick={() => startEdit(cls)} data-testid={`button-edit-course-${cls.id}`}
                        className="p-1 rounded opacity-0 group-hover:opacity-60 hover:!opacity-100 hover:bg-muted transition-all">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => deleteClass(cls.id)} data-testid={`button-delete-course-${cls.id}`}
                        className="p-1 rounded opacity-0 group-hover:opacity-60 hover:!opacity-100 hover:bg-destructive/10 hover:text-destructive transition-all">
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock size={11} /><span>{cls.time}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin size={11} /><span>{cls.room}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{cls.days}</span>
                  </div>
                  <div className="mt-2.5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">Progress</span>
                      <span className="text-xs font-medium text-muted-foreground">{cls.progress}%</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${cls.color}`} style={{ width: `${cls.progress}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

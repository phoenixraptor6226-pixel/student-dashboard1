import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";

interface CalendarEvent {
  id: string;
  date: string;
  title: string;
  type: "class" | "assignment" | "exam" | "personal";
  time?: string;
}

const EVENT_COLORS = {
  class: "bg-primary/10 text-primary border-primary/20",
  assignment: "bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800",
  exam: "bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800",
  personal: "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
};

const DOT_COLORS = {
  class: "bg-primary",
  assignment: "bg-orange-500",
  exam: "bg-red-500",
  personal: "bg-emerald-500",
};

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DEFAULT_EVENTS: CalendarEvent[] = [
  { id: "1", date: formatDate(new Date()), title: "Math Lecture", type: "class", time: "10:00 AM" },
  { id: "2", date: formatDate(new Date()), title: "CS Assignment Due", type: "assignment", time: "11:59 PM" },
  { id: "3", date: formatDate(addDays(new Date(), 2)), title: "Biology Lab", type: "class", time: "2:00 PM" },
  { id: "4", date: formatDate(addDays(new Date(), 4)), title: "Physics Midterm", type: "exam", time: "9:00 AM" },
  { id: "5", date: formatDate(addDays(new Date(), 1)), title: "Study Group", type: "personal", time: "4:00 PM" },
  { id: "6", date: formatDate(addDays(new Date(), 7)), title: "English Essay Due", type: "assignment", time: "11:59 PM" },
  { id: "7", date: formatDate(addDays(new Date(), 10)), title: "Chemistry Final", type: "exam", time: "2:00 PM" },
];

function formatDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function addDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(result.getDate() + n);
  return result;
}

export default function CalendarWidget() {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string>(formatDate(today));
  const [events, setEvents] = useState<CalendarEvent[]>(DEFAULT_EVENTS);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: "", type: "personal" as CalendarEvent["type"], time: "" });

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const getEventsForDate = (dateStr: string) => events.filter((e) => e.date === dateStr);

  const selectedEvents = getEventsForDate(selectedDate);

  const addEvent = () => {
    if (!newEvent.title.trim()) return;
    const ev: CalendarEvent = {
      id: Date.now().toString(),
      date: selectedDate,
      title: newEvent.title,
      type: newEvent.type,
      time: newEvent.time || undefined,
    };
    setEvents((prev) => [...prev, ev]);
    setNewEvent({ title: "", type: "personal", time: "" });
    setShowAddForm(false);
  };

  const removeEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="bg-card border border-card-border rounded-xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-base">
            {MONTHS[month]} {year}
          </h3>
          <div className="flex gap-1">
            <button
              onClick={prevMonth}
              className="p-1.5 rounded-lg hover:bg-muted transition-colors"
              data-testid="button-prev-month"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={nextMonth}
              className="p-1.5 rounded-lg hover:bg-muted transition-colors"
              data-testid="button-next-month"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 mt-3">
          {DAYS.map((d) => (
            <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-0.5 mt-1">
          {cells.map((day, i) => {
            if (day === null) return <div key={`empty-${i}`} />;
            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const isToday = dateStr === formatDate(today);
            const isSelected = dateStr === selectedDate;
            const dayEvents = getEventsForDate(dateStr);

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDate(dateStr)}
                data-testid={`button-date-${dateStr}`}
                className={`relative flex flex-col items-center py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : isToday
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-muted text-foreground"
                }`}
              >
                {day}
                {dayEvents.length > 0 && (
                  <div className="flex gap-0.5 mt-0.5">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <div
                        key={ev.id}
                        className={`w-1 h-1 rounded-full ${
                          isSelected ? "bg-primary-foreground/70" : DOT_COLORS[ev.type]
                        }`}
                      />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold">
            {selectedDate === formatDate(today)
              ? "Today"
              : new Date(selectedDate + "T12:00:00").toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
          </p>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            data-testid="button-add-event"
            className="flex items-center gap-1 text-xs text-primary font-medium hover:underline transition-colors"
          >
            <Plus size={13} />
            Add
          </button>
        </div>

        {showAddForm && (
          <div className="bg-muted/50 rounded-lg p-3 mb-3 space-y-2">
            <input
              type="text"
              placeholder="Event title..."
              value={newEvent.title}
              onChange={(e) => setNewEvent((p) => ({ ...p, title: e.target.value }))}
              data-testid="input-event-title"
              className="w-full bg-card border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <div className="flex gap-2">
              <select
                value={newEvent.type}
                onChange={(e) => setNewEvent((p) => ({ ...p, type: e.target.value as CalendarEvent["type"] }))}
                data-testid="select-event-type"
                className="flex-1 bg-card border border-border rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="class">Class</option>
                <option value="assignment">Assignment</option>
                <option value="exam">Exam</option>
                <option value="personal">Personal</option>
              </select>
              <input
                type="time"
                value={newEvent.time}
                onChange={(e) => setNewEvent((p) => ({ ...p, time: e.target.value }))}
                data-testid="input-event-time"
                className="flex-1 bg-card border border-border rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={addEvent}
                data-testid="button-save-event"
                className="flex-1 bg-primary text-primary-foreground text-sm rounded-md py-1.5 font-medium hover:opacity-90 transition-opacity"
              >
                Save
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                data-testid="button-cancel-event"
                className="flex-1 bg-muted text-muted-foreground text-sm rounded-md py-1.5 font-medium hover:opacity-80 transition-opacity"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {selectedEvents.length === 0 ? (
          <p className="text-sm text-muted-foreground py-2">No events scheduled</p>
        ) : (
          <div className="space-y-2">
            {selectedEvents.map((ev) => (
              <div
                key={ev.id}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-sm ${EVENT_COLORS[ev.type]}`}
                data-testid={`event-item-${ev.id}`}
              >
                <div>
                  <span className="font-medium">{ev.title}</span>
                  {ev.time && <span className="ml-2 opacity-70 text-xs">{ev.time}</span>}
                </div>
                <button
                  onClick={() => removeEvent(ev.id)}
                  data-testid={`button-remove-event-${ev.id}`}
                  className="ml-2 opacity-60 hover:opacity-100 transition-opacity"
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-border">
          {Object.entries(DOT_COLORS).map(([type, color]) => (
            <div key={type} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className={`w-2 h-2 rounded-full ${color}`} />
              <span className="capitalize">{type}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

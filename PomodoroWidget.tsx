import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, RotateCcw, Coffee, Brain, CheckCircle2 } from "lucide-react";
import { useUser } from "@/context/UserContext";

type TimerMode = "focus" | "short" | "long";

const MODES: Record<TimerMode, { label: string; seconds: number; color: string }> = {
  focus: { label: "Focus", seconds: 25 * 60, color: "text-primary" },
  short: { label: "Short Break", seconds: 5 * 60, color: "text-emerald-600 dark:text-emerald-400" },
  long: { label: "Long Break", seconds: 15 * 60, color: "text-sky-600 dark:text-sky-400" },
};

function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

interface Props {
  onSessionComplete?: () => void;
}

export default function PomodoroWidget({ onSessionComplete }: Props) {
  const { logSession } = useUser();
  const [mode, setMode] = useState<TimerMode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.seconds);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [completedToday, setCompletedToday] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total = MODES[mode].seconds;
  const progress = (secondsLeft / total) * 100;
  const circumference = 2 * Math.PI * 52;
  const strokeDash = (progress / 100) * circumference;

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setRunning(false);
  }, []);

  const handleComplete = useCallback(() => {
    stop();
    if (mode === "focus") {
      const minutes = Math.floor(MODES.focus.seconds / 60);
      logSession(minutes);
      const newSessions = sessions + 1;
      setSessions(newSessions);
      setCompletedToday((c) => c + 1);
      onSessionComplete?.();
      if (newSessions % 4 === 0) {
        setMode("long");
        setSecondsLeft(MODES.long.seconds);
      } else {
        setMode("short");
        setSecondsLeft(MODES.short.seconds);
      }
    } else {
      setMode("focus");
      setSecondsLeft(MODES.focus.seconds);
    }
  }, [mode, sessions, stop, onSessionComplete, logSession]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            handleComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, handleComplete]);

  const toggleTimer = () => {
    if (running) {
      stop();
    } else {
      setRunning(true);
    }
  };

  const reset = () => {
    stop();
    setSecondsLeft(MODES[mode].seconds);
  };

  const switchMode = (m: TimerMode) => {
    stop();
    setMode(m);
    setSecondsLeft(MODES[m].seconds);
  };

  const ringColor =
    mode === "focus"
      ? "stroke-primary"
      : mode === "short"
      ? "stroke-emerald-500"
      : "stroke-sky-500";

  return (
    <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Brain size={16} className="text-primary" />
          <h3 className="font-semibold text-base">Focus Timer</h3>
          {completedToday > 0 && (
            <span className="ml-auto text-xs text-muted-foreground">
              {completedToday} session{completedToday !== 1 ? "s" : ""} today
            </span>
          )}
        </div>
      </div>

      <div className="p-5">
        <div className="flex justify-center gap-1.5 mb-5">
          {(Object.keys(MODES) as TimerMode[]).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              data-testid={`button-mode-${m}`}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                mode === m
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {MODES[m].label}
            </button>
          ))}
        </div>

        <div className="flex flex-col items-center">
          <div className="relative w-36 h-36 mb-5">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" className="stroke-muted" strokeWidth="6" />
              <circle
                cx="60" cy="60" r="52"
                fill="none"
                className={`${ringColor} transition-all duration-1000 ease-linear`}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference - strokeDash}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-bold tabular-nums ${MODES[mode].color}`}>
                {formatTime(secondsLeft)}
              </span>
              <span className="text-xs text-muted-foreground mt-0.5">{MODES[mode].label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={reset}
              data-testid="button-pomodoro-reset"
              className="p-2.5 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground transition-colors"
            >
              <RotateCcw size={16} />
            </button>
            <button
              onClick={toggleTimer}
              data-testid="button-pomodoro-toggle"
              className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-full font-semibold text-sm hover:opacity-90 transition-opacity shadow-sm"
            >
              {running ? <Pause size={16} /> : <Play size={16} />}
              {running ? "Pause" : "Start"}
            </button>
          </div>
        </div>

        {sessions > 0 && (
          <div className="mt-5 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2 font-medium">Session progress</p>
            <div className="flex gap-1.5">
              {Array.from({ length: Math.max(4, sessions) }).map((_, i) => (
                <div
                  key={i}
                  className={`h-2 flex-1 rounded-full transition-colors ${i < sessions ? "bg-primary" : "bg-muted"}`}
                />
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">
              {sessions % 4 === 0 ? "Time for a long break!" : `${4 - (sessions % 4)} more until long break`}
            </p>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-2.5">
            <CheckCircle2 size={14} className="text-primary shrink-0" />
            <div>
              <p className="text-xs font-semibold">{completedToday}</p>
              <p className="text-xs text-muted-foreground">Done today</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-2.5">
            <Coffee size={14} className="text-amber-500 shrink-0" />
            <div>
              <p className="text-xs font-semibold">{completedToday * 25} min</p>
              <p className="text-xs text-muted-foreground">Focused</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

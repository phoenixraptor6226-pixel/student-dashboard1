import { TrendingUp, BookCheck, AlertCircle, Star } from "lucide-react";

interface Props {
  streak?: number;
  todaySessions?: number;
}

export default function StatsWidget({ streak = 12, todaySessions = 0 }: Props) {
  const stats = [
    {
      label: "GPA",
      value: "3.72",
      sub: "+0.08 this semester",
      icon: <Star size={18} />,
      color: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-100 dark:bg-amber-950/40",
    },
    {
      label: "Completed",
      value: "24",
      sub: "assignments done",
      icon: <BookCheck size={18} />,
      color: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-100 dark:bg-emerald-950/40",
    },
    {
      label: "Pending",
      value: "6",
      sub: "tasks remaining",
      icon: <AlertCircle size={18} />,
      color: "text-orange-600 dark:text-orange-400",
      bgColor: "bg-orange-100 dark:bg-orange-950/40",
    },
    {
      label: "Streak",
      value: String(streak + (todaySessions > 0 ? 1 : 0)),
      sub: todaySessions > 0 ? `+${todaySessions} session${todaySessions > 1 ? "s" : ""} today` : "days studying",
      icon: <TrendingUp size={18} />,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          data-testid={`stat-${stat.label.toLowerCase()}`}
          className="bg-card border border-card-border rounded-xl p-4 shadow-sm"
        >
          <div className={`inline-flex p-2 rounded-lg ${stat.bgColor} ${stat.color} mb-3`}>
            {stat.icon}
          </div>
          <p className="text-2xl font-bold transition-all duration-300">{stat.value}</p>
          <p className="text-xs font-medium text-muted-foreground mt-0.5">{stat.label}</p>
          <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>
        </div>
      ))}
    </div>
  );
}

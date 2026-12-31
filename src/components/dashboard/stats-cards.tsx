import { Flame, Trophy, TrendingUp, ListChecks } from "lucide-react";

interface StatsCardsProps {
  completionRate: number;
  currentStreak: number;
  longestStreak: number;
  totalHabits: number;
}

export function StatsCards({
  completionRate,
  currentStreak,
  longestStreak,
  totalHabits,
}: StatsCardsProps) {
  const cards = [
    {
      label: "Monthly Completion",
      value: `${completionRate}%`,
      icon: TrendingUp,
      bg: "bg-pastel-blue",
      iconColor: "text-blue-600",
    },
    {
      label: "Current Streak",
      value: `${currentStreak} ${currentStreak === 1 ? "day" : "days"}`,
      icon: Flame,
      bg: "bg-pastel-pink",
      iconColor: "text-pink-600",
    },
    {
      label: "Longest Streak",
      value: `${longestStreak} ${longestStreak === 1 ? "day" : "days"}`,
      icon: Trophy,
      bg: "bg-pastel-yellow",
      iconColor: "text-amber-600",
    },
    {
      label: "Total Habits",
      value: `${totalHabits}`,
      icon: ListChecks,
      bg: "bg-pastel-teal",
      iconColor: "text-teal-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="flex items-center gap-3 bg-white rounded-xl border border-slate-200 shadow-soft px-4 py-3.5"
        >
          <div className={`w-11 h-11 rounded-lg ${card.bg} flex items-center justify-center shrink-0`}>
            <card.icon className={`w-5 h-5 ${card.iconColor}`} />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="text-xs text-slate-400 font-medium truncate">{card.label}</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{card.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

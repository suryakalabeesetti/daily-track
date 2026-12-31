"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { useHabits } from "@/hooks/use-habits";
import { getMonthDays, groupByWeek, toDateKey } from "@/lib/date-utils";
import { computeHabitStats } from "@/lib/stats";
import { HABIT_COLOR_ORDER, type HabitColor, type HabitDTO } from "@/types";
import { DashboardHeader } from "@/components/dashboard/header";
import { MonthNav } from "@/components/dashboard/month-nav";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { ProgressOverview } from "@/components/dashboard/progress-overview";
import { HabitWeeklyHistogram } from "@/components/dashboard/habit-weekly-histogram";
import { HabitGrid } from "@/components/dashboard/habit-grid";
import { SummaryPanel } from "@/components/dashboard/summary-panel";
import { HabitFormModal } from "@/components/dashboard/habit-form-modal";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";

export function DashboardShell({ userName }: { userName: string }) {
  const today = useMemo(() => new Date(), []);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const {
    habits,
    loading,
    error,
    addHabit,
    updateHabit,
    deleteHabit,
    reorderHabits,
    toggleEntry,
    setEntryHours,
  } = useHabits();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitDTO | null>(null);
  const [deletingHabit, setDeletingHabit] = useState<HabitDTO | null>(null);

  const days = useMemo(() => getMonthDays(year, month), [year, month]);
  const weeks = useMemo(() => groupByWeek(days), [days]);

  const monthlyStats = useMemo(() => {
    const todayKey = toDateKey(today);
    const isCurrentMonth =
      year === today.getFullYear() && month === today.getMonth();
    const elapsedDays = isCurrentMonth
      ? days.filter((d) => d.dateKey <= todayKey).length
      : days.length;

    let totalCompletions = 0;
    let bestCurrentStreak = 0;
    let bestLongestStreak = 0;

    for (const habit of habits) {
      const allCompletedDates = habit.entries
        .filter((e) => e.completed)
        .map((e) => new Date(e.date));
      const stats = computeHabitStats(allCompletedDates, elapsedDays, today);
      bestCurrentStreak = Math.max(bestCurrentStreak, stats.currentStreak);
      bestLongestStreak = Math.max(bestLongestStreak, stats.longestStreak);

      totalCompletions += habit.entries.filter(
        (e) => e.completed && days.some((d) => d.dateKey === e.date)
      ).length;
    }

    const possible = habits.length * Math.max(elapsedDays, 1);
    const completionRate =
      habits.length > 0 ? Math.round((totalCompletions / possible) * 100) : 0;

    return {
      completionRate: Math.min(completionRate, 100),
      currentStreak: bestCurrentStreak,
      longestStreak: bestLongestStreak,
    };
  }, [habits, days, year, month, today]);

  // Keeps the bar chart, weekly rings, and habit grid scrolled to the same
  // horizontal position, since they share the same per-day column width.
  const scrollEls = useRef<(HTMLDivElement | null)[]>([]);
  const syncing = useRef(false);
  function makeScrollHandler(index: number) {
    return () => {
      if (syncing.current) return;
      syncing.current = true;
      const left = scrollEls.current[index]?.scrollLeft ?? 0;
      scrollEls.current.forEach((el, i) => {
        if (el && i !== index) el.scrollLeft = left;
      });
      syncing.current = false;
    };
  }

  // Avoid carrying over a scrolled-right position from a previous month,
  // which would otherwise hide the 1st when switching months.
  useEffect(() => {
    scrollEls.current.forEach((el) => {
      if (el) el.scrollLeft = 0;
    });
  }, [year, month]);

  async function handleAddOrEdit(data: {
    name: string;
    icon: string;
    color: HabitColor;
  }) {
    if (editingHabit) {
      return updateHabit(editingHabit.id, data);
    }
    return addHabit(data.name, data.icon, data.color);
  }

  return (
    <div className="min-h-screen w-full bg-slate-50">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 flex flex-col gap-4">
        <DashboardHeader
          userName={userName}
          onAddHabit={() => {
            setEditingHabit(null);
            setModalOpen(true);
          }}
        />

        {loading ? (
          <div className="flex items-center justify-center text-slate-400 py-20">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            Loading your habits...
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-100 text-rose-600 rounded-xl p-6 text-center">
            {error}
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 flex-wrap">
              <MonthNav
                year={year}
                month={month}
                onChange={(y, m) => {
                  setYear(y);
                  setMonth(m);
                }}
              />
            </div>

            <StatsCards
              completionRate={monthlyStats.completionRate}
              currentStreak={monthlyStats.currentStreak}
              longestStreak={monthlyStats.longestStreak}
              totalHabits={habits.length}
            />

            {habits.length > 0 && (
              <>
                <ProgressOverview
                  habits={habits}
                  weeks={weeks}
                  scrollRef={(el) => {
                    scrollEls.current[0] = el;
                  }}
                  onScroll={makeScrollHandler(0)}
                />

                <HabitWeeklyHistogram
                  habits={habits}
                  weeks={weeks}
                  scrollRef={(el) => {
                    scrollEls.current[1] = el;
                  }}
                  onScroll={makeScrollHandler(1)}
                />
              </>
            )}

            <HabitGrid
              habits={habits}
              days={days}
              weeks={weeks}
              onToggle={toggleEntry}
              onSetHours={setEntryHours}
              onRename={(habitId, name) => updateHabit(habitId, { name })}
              onEdit={(habit) => {
                setEditingHabit(habit);
                setModalOpen(true);
              }}
              onDelete={(habit) => setDeletingHabit(habit)}
              onReorder={reorderHabits}
              onQuickAdd={(name, icon) =>
                addHabit(
                  name,
                  icon ?? "Sparkles",
                  HABIT_COLOR_ORDER[habits.length % HABIT_COLOR_ORDER.length]
                )
              }
              scrollRef={(el) => {
                scrollEls.current[2] = el;
              }}
              onScroll={makeScrollHandler(2)}
            />

            <SummaryPanel habits={habits} days={days} weeks={weeks} />
          </>
        )}

        <HabitFormModal
          open={modalOpen}
          initialHabit={editingHabit}
          onClose={() => setModalOpen(false)}
          onSubmit={handleAddOrEdit}
        />

        <ConfirmDialog
          open={!!deletingHabit}
          title="Delete habit?"
          description={`This will permanently remove "${deletingHabit?.name}" and all of its tracked history.`}
          onCancel={() => setDeletingHabit(null)}
          onConfirm={async () => {
            if (deletingHabit) {
              await deleteHabit(deletingHabit.id);
            }
            setDeletingHabit(null);
          }}
        />
      </div>
    </div>
  );
}

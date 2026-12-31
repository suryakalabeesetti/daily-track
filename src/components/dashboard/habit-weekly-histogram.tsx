"use client";

import type { WeekGroup } from "@/lib/date-utils";
import { DAY_COL_WIDTH, weekColor } from "@/lib/date-utils";
import { COLOR_STYLES, type HabitDTO } from "@/types";

interface HabitWeeklyHistogramProps {
  habits: HabitDTO[];
  weeks: WeekGroup[];
  scrollRef?: (el: HTMLDivElement | null) => void;
  onScroll?: () => void;
}

const BAR_MAX = 72;
const BAR_GAP = 4;
const BLOCK_PADDING = 8;

export function HabitWeeklyHistogram({ habits, weeks, scrollRef, onScroll }: HabitWeeklyHistogramProps) {
  if (habits.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-soft p-4">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">Habit Breakdown by Week</h3>
      <div ref={scrollRef} onScroll={onScroll} className="overflow-x-auto">
        <div className="flex items-start gap-1.5 w-max pb-1">
          {weeks.map((week) => {
            const colors = weekColor(week.weekIndex);
            const goal = week.days.length;
            const blockWidth = week.days.length * DAY_COL_WIDTH;
            const rawBarWidth =
              (blockWidth - BLOCK_PADDING - BAR_GAP * Math.max(habits.length - 1, 0)) /
              Math.max(habits.length, 1);
            const barWidth = Math.max(10, Math.min(28, Math.floor(rawBarWidth)));

            return (
              <div
                key={week.weekIndex}
                style={{ width: blockWidth }}
                className={`flex flex-col items-center shrink-0 ${colors.bg} bg-opacity-30 rounded-lg pt-2 pb-2.5 px-1`}
              >
                <p className={`text-[11px] font-semibold ${colors.text} mb-2`}>Week {week.weekIndex + 1}</p>

                <div className="flex items-end justify-center" style={{ height: BAR_MAX, gap: BAR_GAP }}>
                  {habits.map((habit) => {
                    const count = week.days.filter((d) =>
                      habit.entries.some((e) => e.date === d.dateKey && e.completed)
                    ).length;
                    const percent = goal > 0 ? count / goal : 0;
                    const barHeight = Math.max(count > 0 ? 4 : 2, Math.round(percent * BAR_MAX));
                    const habitColors = COLOR_STYLES[habit.color];
                    return (
                      <div
                        key={habit.id}
                        style={{ width: barWidth }}
                        className="flex flex-col items-center justify-end h-full"
                        title={`${habit.name}: ${count}/${goal} days`}
                      >
                        <span className="text-[8px] font-semibold text-slate-500 leading-none mb-0.5">
                          {count}
                        </span>
                        <div className={`w-full rounded-t-sm ${habitColors.solid}`} style={{ height: barHeight }} />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

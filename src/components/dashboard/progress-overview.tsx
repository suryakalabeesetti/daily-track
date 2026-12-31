"use client";

import type { WeekGroup } from "@/lib/date-utils";
import { DAY_COL_WIDTH, weekColor } from "@/lib/date-utils";
import type { HabitDTO } from "@/types";

interface ProgressOverviewProps {
  habits: HabitDTO[];
  weeks: WeekGroup[];
  scrollRef?: (el: HTMLDivElement | null) => void;
  onScroll?: () => void;
}

const BAR_MAX = 56;
const RING_SIZE = 64;

function ProgressRing({ percent, stroke }: { percent: number; stroke: string }) {
  const strokeWidth = 6;
  const radius = (RING_SIZE - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <svg width={RING_SIZE} height={RING_SIZE} viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}>
      <circle
        cx={RING_SIZE / 2}
        cy={RING_SIZE / 2}
        r={radius}
        fill="none"
        stroke="#f1f5f9"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={RING_SIZE / 2}
        cy={RING_SIZE / 2}
        r={radius}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
        style={{ transition: "stroke-dashoffset 0.3s ease" }}
      />
      <text
        x="50%"
        y="50%"
        dominantBaseline="middle"
        textAnchor="middle"
        className="fill-slate-700 text-[13px] font-bold"
      >
        {percent}%
      </text>
    </svg>
  );
}

export function ProgressOverview({ habits, weeks, scrollRef, onScroll }: ProgressOverviewProps) {
  const totalHabits = habits.length;

  function dayCompletion(dateKey: string) {
    const completed = habits.filter((h) =>
      h.entries.some((e) => e.date === dateKey && e.completed)
    ).length;
    const percent = totalHabits > 0 ? Math.round((completed / totalHabits) * 100) : 0;
    return { completed, percent };
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-soft p-4">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">Progress Overview</h3>
      <div ref={scrollRef} onScroll={onScroll} className="overflow-x-auto">
        <div className="flex items-start gap-1.5 w-max pb-1">
          {weeks.map((week) => {
            const colors = weekColor(week.weekIndex);
            const possible = week.days.length * totalHabits;
            const weekCompleted = week.days.reduce(
              (sum, d) => sum + dayCompletion(d.dateKey).completed,
              0
            );
            const weekPercent = possible > 0 ? Math.round((weekCompleted / possible) * 100) : 0;

            return (
              <div
                key={week.weekIndex}
                style={{ width: week.days.length * DAY_COL_WIDTH }}
                className={`flex flex-col items-center shrink-0 ${colors.bg} bg-opacity-30 rounded-lg pt-2 pb-3`}
              >
                <p className={`text-[11px] font-semibold ${colors.text} mb-1.5`}>
                  Week {week.weekIndex + 1}
                </p>

                {/* Bars, one per day in this week */}
                <div className="flex items-end" style={{ height: BAR_MAX }}>
                  {week.days.map((day) => {
                    const { percent } = dayCompletion(day.dateKey);
                    const barHeight = Math.max(
                      percent > 0 ? 4 : 2,
                      Math.round((percent / 100) * BAR_MAX)
                    );
                    return (
                      <div
                        key={day.dateKey}
                        style={{ width: DAY_COL_WIDTH }}
                        className="flex items-end justify-center h-full"
                      >
                        <div
                          className={`w-4 rounded-t-sm ${colors.bar} transition-all duration-300`}
                          style={{ height: barHeight }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Weekly ring, centered under the whole week block */}
                <div className="mt-2.5">
                  <ProgressRing percent={weekPercent} stroke={colors.stroke} />
                </div>
                <p className={`text-[10px] font-medium mt-1 ${colors.text} text-center px-1`}>
                  {week.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

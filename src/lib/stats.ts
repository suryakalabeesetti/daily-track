import { differenceInCalendarDays, isSameDay, startOfDay } from "date-fns";

export interface HabitStats {
  currentStreak: number;
  longestStreak: number;
  completionRate: number; // 0-100, over the period provided
  totalCompletions: number;
}

/**
 * Computes streaks from the complete (unfiltered) history of completed dates
 * for a habit, not just the dates visible in the current month, so that a
 * streak spanning a month boundary is still counted correctly.
 */
export function computeHabitStats(
  completedDates: Date[],
  periodDayCount: number,
  today: Date = new Date()
): HabitStats {
  const sorted = Array.from(
    new Set(completedDates.map((d) => startOfDay(d).getTime()))
  )
    .sort((a, b) => a - b)
    .map((t) => new Date(t));

  const totalCompletions = sorted.length;
  const completionRate =
    periodDayCount > 0
      ? Math.round((totalCompletions / periodDayCount) * 100)
      : 0;

  if (sorted.length === 0) {
    return { currentStreak: 0, longestStreak: 0, completionRate: 0, totalCompletions: 0 };
  }

  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const diff = differenceInCalendarDays(sorted[i], sorted[i - 1]);
    if (diff === 1) {
      run += 1;
    } else {
      longestStreak = Math.max(longestStreak, run);
      run = 1;
    }
  }
  longestStreak = Math.max(longestStreak, run);

  // Current streak: walk backward from today (or yesterday, if today isn't
  // completed yet) counting consecutive completed days.
  const todayStart = startOfDay(today);
  const dateSet = new Set(sorted.map((d) => d.getTime()));

  let currentStreak = 0;
  let cursor = todayStart;
  const todayCompleted = dateSet.has(todayStart.getTime());

  if (!todayCompleted) {
    cursor = new Date(todayStart);
    cursor.setDate(cursor.getDate() - 1);
  }

  while (dateSet.has(startOfDay(cursor).getTime())) {
    currentStreak += 1;
    const prev = new Date(cursor);
    prev.setDate(prev.getDate() - 1);
    cursor = prev;
  }

  return {
    currentStreak,
    longestStreak,
    completionRate: Math.min(completionRate, 100),
    totalCompletions,
  };
}

export function isDateCompleted(completedDates: Date[], date: Date): boolean {
  return completedDates.some((d) => isSameDay(d, date));
}

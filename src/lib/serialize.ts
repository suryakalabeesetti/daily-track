import type { Habit, HabitEntry } from "@prisma/client";

type HabitWithEntries = Habit & { entries: HabitEntry[] };

/**
 * Prisma returns `HabitEntry.date` as a JS Date (midnight UTC, since the
 * column is DATE-only). Reduce it to a plain yyyy-MM-dd string here so every
 * consumer can compare it directly against a MonthDay.dateKey without each
 * one needing to know about the underlying Date/timezone representation.
 */
export function serializeHabit(habit: HabitWithEntries) {
  return {
    ...habit,
    entries: habit.entries.map((e) => ({
      id: e.id,
      date: e.date.toISOString().slice(0, 10),
      completed: e.completed,
      hours: e.hours,
    })),
  };
}

export function serializeHabits(habits: HabitWithEntries[]) {
  return habits.map(serializeHabit);
}

"use client";

import { useCallback, useEffect, useState } from "react";
import type { HabitColor, HabitDTO } from "@/types";

interface UseHabitsResult {
  habits: HabitDTO[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addHabit: (name: string, icon: string, color: HabitColor) => Promise<string | null>;
  updateHabit: (
    id: string,
    patch: Partial<{ name: string; icon: string; color: HabitColor }>
  ) => Promise<string | null>;
  deleteHabit: (id: string) => Promise<string | null>;
  reorderHabits: (orderedIds: string[]) => Promise<void>;
  toggleEntry: (habitId: string, dateKey: string, completed: boolean) => Promise<void>;
  setEntryHours: (habitId: string, dateKey: string, hours: number | null) => Promise<void>;
}

export function useHabits(): UseHabitsResult {
  const [habits, setHabits] = useState<HabitDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/habits");
      if (!res.ok) throw new Error("Failed to load habits");
      const data = await res.json();
      setHabits(data.habits);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load habits");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addHabit = useCallback(
    async (name: string, icon: string, color: HabitColor) => {
      const res = await fetch("/api/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, icon, color }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        return data.error ?? "Failed to add habit";
      }
      const data = await res.json();
      setHabits((prev) => [...prev, data.habit]);
      return null;
    },
    []
  );

  const updateHabit = useCallback(
    async (
      id: string,
      patch: Partial<{ name: string; icon: string; color: HabitColor }>
    ) => {
      const prevHabits = habits;
      setHabits((prev) =>
        prev.map((h) => (h.id === id ? { ...h, ...patch } : h))
      );

      const res = await fetch(`/api/habits/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });

      if (!res.ok) {
        setHabits(prevHabits);
        const data = await res.json().catch(() => ({}));
        return data.error ?? "Failed to update habit";
      }
      return null;
    },
    [habits]
  );

  const deleteHabit = useCallback(
    async (id: string) => {
      const prevHabits = habits;
      setHabits((prev) => prev.filter((h) => h.id !== id));

      const res = await fetch(`/api/habits/${id}`, { method: "DELETE" });
      if (!res.ok) {
        setHabits(prevHabits);
        const data = await res.json().catch(() => ({}));
        return data.error ?? "Failed to delete habit";
      }
      return null;
    },
    [habits]
  );

  const reorderHabits = useCallback(async (orderedIds: string[]) => {
    setHabits((prev) => {
      const map = new Map(prev.map((h) => [h.id, h]));
      return orderedIds
        .map((id) => map.get(id))
        .filter((h): h is HabitDTO => Boolean(h));
    });

    await fetch("/api/habits/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds }),
    });
  }, []);

  const toggleEntry = useCallback(
    async (habitId: string, dateKey: string, completed: boolean) => {
      setHabits((prev) =>
        prev.map((h) => {
          if (h.id !== habitId) return h;
          const existing = h.entries.find((e) => e.date === dateKey);
          if (completed) {
            if (existing) {
              return {
                ...h,
                entries: h.entries.map((e) =>
                  e.date === dateKey ? { ...e, completed: true } : e
                ),
              };
            }
            return {
              ...h,
              entries: [
                ...h.entries,
                { id: `temp-${dateKey}`, date: dateKey, completed: true, hours: null },
              ],
            };
          }
          // Keep the row (and any logged hours) when unchecking, unless no
          // hours were logged either, in which case drop it entirely.
          if (existing?.hours) {
            return {
              ...h,
              entries: h.entries.map((e) =>
                e.date === dateKey ? { ...e, completed: false } : e
              ),
            };
          }
          return {
            ...h,
            entries: h.entries.filter((e) => e.date !== dateKey),
          };
        })
      );

      await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ habitId, date: dateKey, completed }),
      });
    },
    []
  );

  const setEntryHours = useCallback(
    async (habitId: string, dateKey: string, hours: number | null) => {
      setHabits((prev) =>
        prev.map((h) => {
          if (h.id !== habitId) return h;
          const existing = h.entries.find((e) => e.date === dateKey);
          if (existing) {
            if (!hours && !existing.completed) {
              return {
                ...h,
                entries: h.entries.filter((e) => e.date !== dateKey),
              };
            }
            return {
              ...h,
              entries: h.entries.map((e) => (e.date === dateKey ? { ...e, hours } : e)),
            };
          }
          if (!hours) return h;
          return {
            ...h,
            entries: [
              ...h.entries,
              { id: `temp-${dateKey}`, date: dateKey, completed: false, hours },
            ],
          };
        })
      );

      await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ habitId, date: dateKey, hours }),
      });
    },
    []
  );

  return {
    habits,
    loading,
    error,
    refresh,
    addHabit,
    updateHabit,
    deleteHabit,
    reorderHabits,
    toggleEntry,
    setEntryHours,
  };
}

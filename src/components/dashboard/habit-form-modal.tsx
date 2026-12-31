"use client";

import { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import { HABIT_ICON_NAMES, getHabitIcon } from "@/lib/habit-icons";
import { COLOR_STYLES, HABIT_COLOR_ORDER, type HabitColor, type HabitDTO } from "@/types";

interface HabitFormModalProps {
  open: boolean;
  initialHabit?: HabitDTO | null;
  onClose: () => void;
  onSubmit: (data: { name: string; icon: string; color: HabitColor }) => Promise<string | null>;
}

export function HabitFormModal({
  open,
  initialHabit,
  onClose,
  onSubmit,
}: HabitFormModalProps) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("Sparkles");
  const [color, setColor] = useState<HabitColor>("SKY");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setName(initialHabit?.name ?? "");
      setIcon(initialHabit?.icon ?? "Sparkles");
      setColor(initialHabit?.color ?? "SKY");
      setError(null);
    }
  }, [open, initialHabit]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Habit name is required");
      return;
    }
    setLoading(true);
    const result = await onSubmit({ name: name.trim(), icon, color });
    setLoading(false);
    if (result) {
      setError(result);
      return;
    }
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 backdrop-blur-sm px-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl2 shadow-card w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            {initialHabit ? "Edit Habit" : "New Habit"}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Name
            </label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Drink Water"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus-ring text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Icon
            </label>
            <div className="grid grid-cols-10 gap-1.5">
              {HABIT_ICON_NAMES.map((iconName) => {
                const Icon = getHabitIcon(iconName);
                const active = iconName === icon;
                return (
                  <button
                    type="button"
                    key={iconName}
                    onClick={() => setIcon(iconName)}
                    aria-label={iconName}
                    className={`aspect-square flex items-center justify-center rounded-lg border transition-colors ${
                      active
                        ? "border-brand-400 bg-brand-50 text-brand-600"
                        : "border-slate-200 text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Color
            </label>
            <div className="flex flex-wrap gap-2">
              {HABIT_COLOR_ORDER.map((c) => {
                const styles = COLOR_STYLES[c];
                const active = c === color;
                return (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setColor(c)}
                    aria-label={c}
                    className={`w-8 h-8 rounded-full ${styles.solid} transition-transform ${
                      active ? "scale-110 ring-2 ring-offset-2 ring-slate-300" : ""
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white text-sm font-medium transition-colors"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {initialHabit ? "Save changes" : "Add habit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { Check, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import type { MonthDay, WeekGroup } from "@/lib/date-utils";
import { DAY_COL_WIDTH, toDateKey, weekColor } from "@/lib/date-utils";
import { getHabitIcon } from "@/lib/habit-icons";
import { COLOR_STYLES, type HabitDTO } from "@/types";

interface HabitGridProps {
  habits: HabitDTO[];
  days: MonthDay[];
  weeks: WeekGroup[];
  onToggle: (habitId: string, dateKey: string, completed: boolean) => void;
  onSetHours: (habitId: string, dateKey: string, hours: number | null) => void;
  onRename: (habitId: string, name: string) => void;
  onEdit: (habit: HabitDTO) => void;
  onDelete: (habit: HabitDTO) => void;
  onReorder: (orderedIds: string[]) => void;
  onQuickAdd: (name: string, icon?: string) => void;
  scrollRef?: (el: HTMLDivElement | null) => void;
  onScroll?: () => void;
}

const NUM_W = 28;
const NAME_W = 260;
const ACTIONS_W = 56;
const CHECK_SIZE = 20;

const SUGGESTED_HABITS: { name: string; icon: string }[] = [
  { name: "LeetCode Practice", icon: "Code2" },
  { name: "English Practice", icon: "Pencil" },
  { name: "Reading", icon: "BookOpen" },
  { name: "Exercise", icon: "Dumbbell" },
  { name: "Learn New Technologies", icon: "Brain" },
];

const stickyLeft = "sticky z-10 bg-white";
const headerSticky = "sticky z-20 bg-slate-50";

export function HabitGrid({
  habits,
  days,
  weeks,
  onToggle,
  onSetHours,
  onRename,
  onEdit,
  onDelete,
  onReorder,
  onQuickAdd,
  scrollRef,
  onScroll,
}: HabitGridProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [newHabitName, setNewHabitName] = useState("");
  const [editingHoursCell, setEditingHoursCell] = useState<{ habitId: string; dateKey: string } | null>(
    null
  );
  const todayKey = toDateKey(new Date());

  const suggestions = useMemo(() => {
    const existing = new Set(habits.map((h) => h.name.trim().toLowerCase()));
    return SUGGESTED_HABITS.filter((s) => !existing.has(s.name.toLowerCase()));
  }, [habits]);

  function handleDrop(targetIndex: number) {
    if (dragIndex === null || dragIndex === targetIndex) return;
    const reordered = [...habits];
    const [moved] = reordered.splice(dragIndex, 1);
    reordered.splice(targetIndex, 0, moved);
    onReorder(reordered.map((h) => h.id));
    setDragIndex(null);
  }

  function submitNewHabit() {
    const name = newHabitName.trim();
    if (!name) return;
    onQuickAdd(name);
    setNewHabitName("");
  }

  function commitHours(habitId: string, dateKey: string, value: string) {
    const trimmed = value.trim();
    const hours = trimmed === "" ? null : Math.max(0, Math.min(24, Number(trimmed)));
    onSetHours(habitId, dateKey, Number.isNaN(hours as number) ? null : hours);
    setEditingHoursCell(null);
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-soft overflow-hidden">
      {habits.length === 0 && (
        <div className="p-5 border-b border-slate-100 bg-gradient-to-br from-brand-50/70 to-white">
          <p className="text-sm font-semibold text-slate-700 mb-1">
            Welcome! Get started with a few popular habits
          </p>
          <p className="text-xs text-slate-400 mb-3">
            Tap one to add it instantly, or type your own in the table below.
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => {
              const Icon = getHabitIcon(s.icon);
              return (
                <button
                  key={s.name}
                  onClick={() => onQuickAdd(s.name, s.icon)}
                  className="flex items-center gap-1.5 bg-white border border-slate-200 hover:border-brand-300 hover:bg-brand-50 text-slate-600 hover:text-brand-700 text-xs font-medium px-3 py-1.5 rounded-full transition-colors shadow-soft"
                >
                  <Icon className="w-3.5 h-3.5" />
                  {s.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {habits.length > 0 && (
        <p className="px-4 pt-3 text-[11px] text-slate-400">
          Double-click a checkbox to log hours worked that day.
        </p>
      )}

      <div ref={scrollRef} onScroll={onScroll} className="overflow-auto max-h-[65vh]">
        <table className="border-collapse table-fixed">
          <colgroup>
            <col style={{ width: NUM_W }} />
            <col style={{ width: NAME_W }} />
            {days.map((day) => (
              <col key={day.dateKey} style={{ width: DAY_COL_WIDTH }} />
            ))}
            <col style={{ width: ACTIONS_W }} />
          </colgroup>
          <thead className="sticky top-0 z-30">
            {/* Week-color header */}
            <tr>
              <th style={{ width: NUM_W, left: 0 }} className={`${headerSticky} border-b border-r border-slate-200`} />
              <th
                style={{ width: NAME_W, left: NUM_W }}
                className={`${headerSticky} border-b border-r border-slate-200 px-2 py-1.5 text-left text-xs font-semibold text-slate-500`}
              >
                Habit
              </th>
              {weeks.map((week) => {
                const colors = weekColor(week.weekIndex);
                return (
                  <th
                    key={week.weekIndex}
                    colSpan={week.days.length}
                    className={`${colors.bg} border-b border-r border-slate-200 px-1 py-1.5 text-xs font-semibold ${colors.text} text-center whitespace-nowrap`}
                  >
                    {week.label}
                  </th>
                );
              })}
              <th style={{ width: ACTIONS_W }} className="border-b border-slate-200 bg-slate-50" />
            </tr>

            {/* Weekday initials + date numbers */}
            <tr>
              <th style={{ width: NUM_W, left: 0 }} className={`${headerSticky} border-b border-r border-slate-200`} />
              <th style={{ width: NAME_W, left: NUM_W }} className={`${headerSticky} border-b border-r border-slate-200`} />
              {weeks.flatMap((week) =>
                week.days.map((day) => (
                  <th
                    key={day.dateKey}
                    style={{ width: DAY_COL_WIDTH }}
                    className={`${weekColor(week.weekIndex).bg} bg-opacity-50 border-b border-r border-slate-200/70 py-1 text-[10px] font-medium text-slate-500 text-center ${
                      day.isToday ? "ring-1 ring-inset ring-brand-400" : ""
                    }`}
                  >
                    <div className="leading-none">{day.weekdayShort.slice(0, 1)}</div>
                    <div className="text-xs font-bold text-slate-700 leading-none mt-0.5">{day.dayOfMonth}</div>
                  </th>
                ))
              )}
              <th style={{ width: ACTIONS_W }} className="border-b border-slate-200 bg-slate-50" />
            </tr>
          </thead>

          <tbody>
            {habits.map((habit, index) => {
              const Icon = getHabitIcon(habit.icon);
              const colors = COLOR_STYLES[habit.color];
              const entryByDate = new Map(habit.entries.map((e) => [e.date, e]));

              return (
                <tr
                  key={habit.id}
                  draggable
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDrop(index)}
                  className={`group ${dragIndex === index ? "opacity-50" : ""} ${
                    index % 2 === 1 ? "bg-slate-50/50" : "bg-white"
                  }`}
                >
                  <td
                    style={{ width: NUM_W, left: 0 }}
                    className={`${stickyLeft} group-hover:bg-slate-50 border-b border-r border-slate-200 text-center text-xs text-slate-400 font-medium`}
                  >
                    {index + 1}
                  </td>
                  <td
                    style={{ width: NAME_W, left: NUM_W }}
                    className={`${stickyLeft} group-hover:bg-slate-50 border-b border-r border-slate-200 px-2 py-2`}
                  >
                    <div className="flex items-center gap-1.5">
                      <GripVertical className="w-3.5 h-3.5 text-slate-300 cursor-grab shrink-0" />
                      <div className={`w-5 h-5 rounded ${colors.bg} flex items-center justify-center shrink-0`}>
                        <Icon className={`w-3 h-3 ${colors.text}`} />
                      </div>
                      <input
                        key={`${habit.id}-${habit.name}`}
                        defaultValue={habit.name}
                        aria-label={`Rename ${habit.name}`}
                        title={habit.name}
                        onBlur={(e) => {
                          const value = e.target.value.trim();
                          if (value && value !== habit.name) {
                            onRename(habit.id, value);
                          } else {
                            e.target.value = habit.name;
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                        }}
                        className="bg-transparent border-none text-sm font-medium text-slate-700 w-full min-w-0 focus:outline-none focus:ring-1 focus:ring-brand-300 rounded px-1"
                      />
                    </div>
                  </td>
                  {weeks.flatMap((week) =>
                    week.days.map((day) => {
                      const entry = entryByDate.get(day.dateKey);
                      const isCompleted = entry?.completed ?? false;
                      const hours = entry?.hours ?? null;
                      const isFuture = day.dateKey > todayKey;
                      const isEditingHours =
                        editingHoursCell?.habitId === habit.id && editingHoursCell?.dateKey === day.dateKey;

                      return (
                        <td
                          key={day.dateKey}
                          style={{ width: DAY_COL_WIDTH }}
                          className="relative border-b border-r border-slate-100 text-center p-0"
                        >
                          {isEditingHours ? (
                            <input
                              type="number"
                              step={0.25}
                              min={0}
                              max={24}
                              autoFocus
                              defaultValue={hours ?? ""}
                              onBlur={(e) => commitHours(habit.id, day.dateKey, e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                                if (e.key === "Escape") setEditingHoursCell(null);
                              }}
                              className="w-full h-8 my-1 text-[11px] text-center border border-brand-400 rounded outline-none"
                            />
                          ) : (
                            <button
                              disabled={isFuture}
                              onClick={() => onToggle(habit.id, day.dateKey, !isCompleted)}
                              onDoubleClick={() => {
                                if (!isFuture) setEditingHoursCell({ habitId: habit.id, dateKey: day.dateKey });
                              }}
                              aria-label={`Toggle ${habit.name} on ${day.dateKey}`}
                              title={hours ? `${hours}h logged — double-click to edit` : "Double-click to log hours"}
                              style={{ width: CHECK_SIZE, height: CHECK_SIZE }}
                              className={`relative mx-auto my-1 flex items-center justify-center rounded border-2 bg-white transition-all ${
                                isFuture
                                  ? "opacity-30 cursor-not-allowed border-slate-200"
                                  : isCompleted
                                    ? `${colors.border} cursor-pointer hover:scale-110`
                                    : "border-slate-300 cursor-pointer hover:scale-110 hover:border-slate-400"
                              }`}
                            >
                              {isCompleted && (
                                <Check className={`w-3.5 h-3.5 ${colors.text}`} strokeWidth={3.5} />
                              )}
                              {hours != null && hours > 0 && (
                                <span className="absolute -bottom-1.5 -right-1.5 bg-slate-700 text-white text-[6px] font-semibold leading-none rounded-full px-[3px] py-[1.5px]">
                                  {hours}h
                                </span>
                              )}
                            </button>
                          )}
                        </td>
                      );
                    })
                  )}
                  <td className="border-b border-slate-100">
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity justify-center">
                      <button
                        onClick={() => onEdit(habit)}
                        aria-label={`Edit ${habit.name}`}
                        className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDelete(habit)}
                        aria-label={`Delete ${habit.name}`}
                        className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {/* Quick-add row */}
            <tr>
              <td
                style={{ width: NUM_W, left: 0 }}
                className={`${stickyLeft} border-t border-r border-slate-200 text-center`}
              >
                <Plus className="w-3.5 h-3.5 text-brand-400 mx-auto" />
              </td>
              <td
                style={{ width: NAME_W, left: NUM_W }}
                className={`${stickyLeft} border-t border-r border-slate-200 px-2 py-2`}
              >
                <input
                  value={newHabitName}
                  onChange={(e) => setNewHabitName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") submitNewHabit();
                  }}
                  onBlur={submitNewHabit}
                  placeholder="Add habit..."
                  aria-label="New habit name"
                  className="bg-transparent border-none text-sm text-slate-500 placeholder:text-slate-400 w-full min-w-0 focus:outline-none focus:ring-1 focus:ring-brand-300 rounded px-1"
                />
              </td>
              <td colSpan={days.length} className="border-t border-slate-100" />
              <td className="border-t border-slate-100" />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

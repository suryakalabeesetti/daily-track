"use client";

import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function MonthNav({
  year,
  month,
  onChange,
}: {
  year: number;
  month: number;
  onChange: (year: number, month: number) => void;
}) {
  function go(delta: number) {
    let newMonth = month + delta;
    let newYear = year;
    if (newMonth < 0) {
      newMonth = 11;
      newYear -= 1;
    } else if (newMonth > 11) {
      newMonth = 0;
      newYear += 1;
    }
    onChange(newYear, newMonth);
  }

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  return (
    <div className="flex items-center gap-1 bg-white rounded-lg border border-slate-200 shadow-soft px-2 py-1.5">
      <button
        onClick={() => go(-1)}
        aria-label="Previous month"
        className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <h2 className="text-sm font-semibold text-slate-700 min-w-[130px] text-center whitespace-nowrap">
        {MONTH_NAMES[month]} {year}
      </h2>
      <button
        onClick={() => go(1)}
        aria-label="Next month"
        className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
      {!isCurrentMonth && (
        <button
          onClick={() => onChange(today.getFullYear(), today.getMonth())}
          aria-label="Jump to current month"
          title="Jump to current month"
          className="ml-1 flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-brand-600 hover:bg-brand-50 transition-colors"
        >
          <CalendarDays className="w-3.5 h-3.5" />
          Today
        </button>
      )}
    </div>
  );
}

import {
  eachDayOfInterval,
  endOfMonth,
  format,
  getISOWeek,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  endOfWeek,
} from "date-fns";

export const DATE_FMT = "yyyy-MM-dd";

export function toDateKey(date: Date): string {
  return format(date, DATE_FMT);
}

export function parseDateKey(key: string): Date {
  return parseISO(key);
}

export interface MonthDay {
  date: Date;
  dateKey: string;
  dayOfMonth: number;
  weekdayShort: string;
  isToday: boolean;
  isWeekend: boolean;
  weekIndex: number;
}

export interface WeekGroup {
  weekIndex: number;
  label: string;
  days: MonthDay[];
}

/**
 * Builds the list of days in a given month, each tagged with a weekIndex
 * representing which calendar week (Mon-Sun) of the month it falls into,
 * so the grid can be partitioned into color-coded weekly sections.
 */
export function getMonthDays(year: number, month: number): MonthDay[] {
  const start = startOfMonth(new Date(year, month, 1));
  const end = endOfMonth(start);
  const days = eachDayOfInterval({ start, end });

  const firstWeekStart = startOfWeek(start, { weekStartsOn: 1 });

  return days.map((date) => {
    const weekOfMonthStart = startOfWeek(date, { weekStartsOn: 1 });
    const weekIndex = Math.round(
      (weekOfMonthStart.getTime() - firstWeekStart.getTime()) /
        (7 * 24 * 60 * 60 * 1000)
    );

    return {
      date,
      dateKey: toDateKey(date),
      dayOfMonth: date.getDate(),
      weekdayShort: format(date, "EEE"),
      isToday: isToday(date),
      isWeekend: [0, 6].includes(date.getDay()),
      weekIndex,
    };
  });
}

export function groupByWeek(days: MonthDay[]): WeekGroup[] {
  const map = new Map<number, MonthDay[]>();
  for (const day of days) {
    if (!map.has(day.weekIndex)) map.set(day.weekIndex, []);
    map.get(day.weekIndex)!.push(day);
  }

  return Array.from(map.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([weekIndex, days]) => {
      const first = days[0].date;
      const last = days[days.length - 1].date;
      return {
        weekIndex,
        label: `${format(first, "MMM d")} - ${format(last, "MMM d")}`,
        days,
      };
    });
}

/** Fixed width (px) of a single date column, shared across the bar chart,
 * weekly rings, and habit grid so all three stay aligned. */
export const DAY_COL_WIDTH = 36;

export const WEEK_COLORS = [
  { bg: "bg-pastel-blue", border: "border-blue-200", text: "text-blue-700", stroke: "#60a5fa", bar: "bg-blue-400" },
  { bg: "bg-pastel-pink", border: "border-pink-200", text: "text-pink-700", stroke: "#f472b6", bar: "bg-pink-400" },
  { bg: "bg-pastel-teal", border: "border-teal-200", text: "text-teal-700", stroke: "#2dd4bf", bar: "bg-teal-400" },
  { bg: "bg-pastel-yellow", border: "border-amber-200", text: "text-amber-700", stroke: "#fbbf24", bar: "bg-amber-400" },
  { bg: "bg-pastel-lavender", border: "border-violet-200", text: "text-violet-700", stroke: "#a78bfa", bar: "bg-violet-400" },
];

export function weekColor(weekIndex: number) {
  return WEEK_COLORS[weekIndex % WEEK_COLORS.length];
}

export function isSameMonthAs(date: Date, year: number, month: number) {
  return isSameMonth(date, new Date(year, month, 1));
}

export { getISOWeek, startOfWeek, endOfWeek };

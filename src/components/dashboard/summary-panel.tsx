import type { MonthDay, WeekGroup } from "@/lib/date-utils";
import { toDateKey } from "@/lib/date-utils";
import type { HabitDTO } from "@/types";

interface SummaryPanelProps {
  habits: HabitDTO[];
  days: MonthDay[];
  weeks: WeekGroup[];
}

const RING_SIZE = 84;

function Ring({ percent, stroke }: { percent: number; stroke: string }) {
  const strokeWidth = 8;
  const radius = (RING_SIZE - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <svg width={RING_SIZE} height={RING_SIZE} viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`} className="shrink-0">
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
        className="fill-slate-900 font-bold text-[18px]"
      >
        {percent}%
      </text>
    </svg>
  );
}

function SummaryCard({
  title,
  subtitle,
  percent,
  completed,
  incomplete,
  total,
  bg,
  stroke,
}: {
  title: string;
  subtitle?: string;
  percent: number;
  completed: number;
  incomplete: number;
  total: number;
  bg: string;
  stroke: string;
}) {
  return (
    <div className={`flex-1 min-w-[260px] rounded-xl border border-slate-200 ${bg} p-5 flex items-center gap-5`}>
      <Ring percent={percent} stroke={stroke} />
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{title}</p>
        {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
        <div className="flex gap-4 mt-2.5 text-sm">
          <div>
            <p className="font-bold text-slate-900 leading-none">{completed}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">done</p>
          </div>
          <div>
            <p className="font-bold text-slate-900 leading-none">{incomplete}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">remaining</p>
          </div>
          <div>
            <p className="font-bold text-slate-900 leading-none">{total}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">total</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SummaryPanel({ habits, days, weeks }: SummaryPanelProps) {
  if (habits.length === 0) return null;

  const todayKey = toDateKey(new Date());
  const activeWeek = weeks.find((w) => w.days.some((d) => d.dateKey === todayKey)) ?? weeks[weeks.length - 1];

  const weekTotal = activeWeek ? activeWeek.days.length * habits.length : 0;
  const weekCompleted = activeWeek
    ? activeWeek.days.reduce(
        (sum, d) => sum + habits.filter((h) => h.entries.some((e) => e.date === d.dateKey && e.completed)).length,
        0
      )
    : 0;
  const weekPercent = weekTotal > 0 ? Math.round((weekCompleted / weekTotal) * 100) : 0;

  const monthTotal = days.length * habits.length;
  const monthCompleted = habits.reduce(
    (sum, h) => sum + h.entries.filter((e) => e.completed && days.some((d) => d.dateKey === e.date)).length,
    0
  );
  const monthPercent = monthTotal > 0 ? Math.round((monthCompleted / monthTotal) * 100) : 0;

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <SummaryCard
        title="Weekly Habits"
        subtitle={activeWeek?.label}
        percent={weekPercent}
        completed={weekCompleted}
        incomplete={weekTotal - weekCompleted}
        total={weekTotal}
        bg="bg-pastel-blue"
        stroke="#60a5fa"
      />
      <SummaryCard
        title="Monthly Habits"
        percent={monthPercent}
        completed={monthCompleted}
        incomplete={monthTotal - monthCompleted}
        total={monthTotal}
        bg="bg-pastel-pink"
        stroke="#f472b6"
      />
    </div>
  );
}

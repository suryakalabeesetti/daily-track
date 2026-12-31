"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { CheckCircle2, LogOut, Plus } from "lucide-react";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function DashboardHeader({
  userName,
  onAddHabit,
}: {
  userName: string;
  onAddHabit: () => void;
}) {
  const [signingOut, setSigningOut] = useState(false);

  return (
    <header className="flex items-center justify-between gap-4 flex-wrap w-full">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-soft shrink-0">
          <CheckCircle2 className="w-5 h-5 text-white" />
        </div>
        <div className="leading-tight">
          <h1 className="text-lg font-bold text-slate-900">Dially Track</h1>
          <p className="text-xs text-slate-400">Daily Habit Tracker</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onAddHabit}
          className="flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow-soft"
        >
          <Plus className="w-4 h-4" />
          Add Habit
        </button>

        <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-pastel-lavender flex items-center justify-center text-xs font-bold text-violet-700 shrink-0">
            {initials(userName) || "?"}
          </div>
          <span className="text-sm font-medium text-slate-700 hidden sm:inline whitespace-nowrap max-w-[160px] truncate">
            {userName}
          </span>
          <button
            onClick={async () => {
              setSigningOut(true);
              await signOut({ callbackUrl: "/login" });
            }}
            disabled={signingOut}
            aria-label="Sign out"
            title="Sign out"
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-60"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

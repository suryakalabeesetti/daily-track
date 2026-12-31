export type HabitColor =
  | "PINK"
  | "PEACH"
  | "YELLOW"
  | "MINT"
  | "SKY"
  | "LAVENDER"
  | "LILAC"
  | "ROSE";

export interface HabitEntryDTO {
  id: string;
  date: string; // ISO date string (yyyy-MM-dd)
  completed: boolean;
  hours: number | null;
}

export interface HabitDTO {
  id: string;
  userId: string;
  name: string;
  icon: string | null;
  color: HabitColor;
  order: number;
  archived: boolean;
  entries: HabitEntryDTO[];
}

export const COLOR_STYLES: Record<
  HabitColor,
  { bg: string; border: string; text: string; solid: string; ring: string }
> = {
  PINK: { bg: "bg-pastel-pink", border: "border-pink-200", text: "text-pink-700", solid: "bg-pink-400", ring: "ring-pink-300" },
  PEACH: { bg: "bg-pastel-peach", border: "border-orange-200", text: "text-orange-700", solid: "bg-orange-400", ring: "ring-orange-300" },
  YELLOW: { bg: "bg-pastel-yellow", border: "border-amber-200", text: "text-amber-700", solid: "bg-amber-400", ring: "ring-amber-300" },
  MINT: { bg: "bg-pastel-teal", border: "border-teal-200", text: "text-teal-700", solid: "bg-teal-400", ring: "ring-teal-300" },
  SKY: { bg: "bg-pastel-blue", border: "border-blue-200", text: "text-blue-700", solid: "bg-blue-400", ring: "ring-blue-300" },
  LAVENDER: { bg: "bg-pastel-lavender", border: "border-violet-200", text: "text-violet-700", solid: "bg-violet-400", ring: "ring-violet-300" },
  LILAC: { bg: "bg-pastel-lilac", border: "border-purple-200", text: "text-purple-700", solid: "bg-purple-400", ring: "ring-purple-300" },
  ROSE: { bg: "bg-pastel-rose", border: "border-rose-200", text: "text-rose-700", solid: "bg-rose-400", ring: "ring-rose-300" },
};

export const HABIT_COLOR_ORDER: HabitColor[] = [
  "SKY",
  "PINK",
  "MINT",
  "YELLOW",
  "LAVENDER",
  "PEACH",
  "ROSE",
  "LILAC",
];

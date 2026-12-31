import {
  Sparkles,
  GlassWater,
  Dumbbell,
  BookOpen,
  Brain,
  Moon,
  Sun,
  Apple,
  Bike,
  Guitar,
  Pencil,
  Code2,
  Heart,
  Leaf,
  Music,
  Coffee,
  Smile,
  Target,
  Wallet,
  Phone,
  type LucideIcon,
} from "lucide-react";

export const HABIT_ICONS: Record<string, LucideIcon> = {
  Sparkles,
  GlassWater,
  Dumbbell,
  BookOpen,
  Brain,
  Moon,
  Sun,
  Apple,
  Bike,
  Guitar,
  Pencil,
  Code2,
  Heart,
  Leaf,
  Music,
  Coffee,
  Smile,
  Target,
  Wallet,
  Phone,
};

export const HABIT_ICON_NAMES = Object.keys(HABIT_ICONS);

export function getHabitIcon(name?: string | null): LucideIcon {
  if (name && HABIT_ICONS[name]) return HABIT_ICONS[name];
  return Sparkles;
}

import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required").max(80),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const habitColors = [
  "PINK",
  "PEACH",
  "YELLOW",
  "MINT",
  "SKY",
  "LAVENDER",
  "LILAC",
  "ROSE",
] as const;

export const createHabitSchema = z.object({
  name: z.string().min(1, "Habit name is required").max(60),
  icon: z.string().min(1).max(40).default("Sparkles"),
  color: z.enum(habitColors).default("SKY"),
});

export const updateHabitSchema = z.object({
  name: z.string().min(1, "Habit name is required").max(60).optional(),
  icon: z.string().min(1).max(40).optional(),
  color: z.enum(habitColors).optional(),
  archived: z.boolean().optional(),
});

export const reorderHabitsSchema = z.object({
  orderedIds: z.array(z.string()).min(1),
});

export const toggleEntrySchema = z
  .object({
    habitId: z.string().min(1),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
    completed: z.boolean().optional(),
    hours: z.number().min(0).max(24).nullable().optional(),
  })
  .refine((data) => data.completed !== undefined || data.hours !== undefined, {
    message: "Provide completed or hours",
  });

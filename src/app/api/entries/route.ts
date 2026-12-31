import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toggleEntrySchema } from "@/lib/validations";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = toggleEntrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { habitId, date, completed, hours } = parsed.data;

  const habit = await prisma.habit.findUnique({ where: { id: habitId } });
  if (!habit || habit.userId !== session.user.id) {
    return NextResponse.json({ error: "Habit not found" }, { status: 404 });
  }

  const entryDate = new Date(date);
  const existing = await prisma.habitEntry.findUnique({
    where: { habitId_date: { habitId, date: entryDate } },
  });

  const nextCompleted = completed ?? existing?.completed ?? false;
  const nextHours = hours !== undefined ? hours : (existing?.hours ?? null);

  if (!nextCompleted && !nextHours) {
    await prisma.habitEntry.deleteMany({
      where: { habitId, date: entryDate },
    });
    return NextResponse.json({ success: true, completed: false, hours: null });
  }

  const entry = await prisma.habitEntry.upsert({
    where: { habitId_date: { habitId, date: entryDate } },
    update: { completed: nextCompleted, hours: nextHours },
    create: { habitId, date: entryDate, completed: nextCompleted, hours: nextHours },
  });

  return NextResponse.json({
    success: true,
    entry: { ...entry, date: entry.date.toISOString().slice(0, 10) },
  });
}

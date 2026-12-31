import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeHabit, serializeHabits } from "@/lib/serialize";
import { createHabitSchema } from "@/lib/validations";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const habits = await prisma.habit.findMany({
    where: { userId: session.user.id, archived: false },
    orderBy: { order: "asc" },
    include: { entries: true },
  });

  return NextResponse.json({ habits: serializeHabits(habits) });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createHabitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const maxOrder = await prisma.habit.aggregate({
    where: { userId: session.user.id },
    _max: { order: true },
  });

  const habit = await prisma.habit.create({
    data: {
      userId: session.user.id,
      name: parsed.data.name,
      icon: parsed.data.icon,
      color: parsed.data.color,
      order: (maxOrder._max.order ?? -1) + 1,
    },
    include: { entries: true },
  });

  return NextResponse.json({ habit: serializeHabit(habit) }, { status: 201 });
}

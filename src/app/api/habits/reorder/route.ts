import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reorderHabitsSchema } from "@/lib/validations";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = reorderHabitsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const owned = await prisma.habit.findMany({
    where: { userId: session.user.id, id: { in: parsed.data.orderedIds } },
    select: { id: true },
  });
  const ownedIds = new Set(owned.map((h) => h.id));

  const updates = parsed.data.orderedIds
    .filter((id) => ownedIds.has(id))
    .map((id, index) =>
      prisma.habit.update({ where: { id }, data: { order: index } })
    );

  await prisma.$transaction(updates);

  return NextResponse.json({ success: true });
}

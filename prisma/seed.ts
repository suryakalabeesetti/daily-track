import { PrismaClient, HabitColor } from "@prisma/client";
import bcrypt from "bcryptjs";
import { subDays, format } from "date-fns";

const prisma = new PrismaClient();

const COLORS: HabitColor[] = [
  "PINK",
  "PEACH",
  "YELLOW",
  "MINT",
  "SKY",
  "LAVENDER",
  "LILAC",
  "ROSE",
];

async function main() {
  const email = "demo@dially.app";
  const password = await bcrypt.hash("demo1234", 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: "Demo User",
      password,
    },
  });

  const habitNames = [
    { name: "Drink Water", icon: "GlassWater" },
    { name: "Exercise", icon: "Dumbbell" },
    { name: "Read", icon: "BookOpen" },
    { name: "Meditate", icon: "Brain" },
    { name: "Sleep 8h", icon: "Moon" },
  ];

  const existing = await prisma.habit.count({ where: { userId: user.id } });
  if (existing === 0) {
    const habits = [];
    for (let i = 0; i < habitNames.length; i++) {
      const habit = await prisma.habit.create({
        data: {
          userId: user.id,
          name: habitNames[i].name,
          icon: habitNames[i].icon,
          color: COLORS[i % COLORS.length],
          order: i,
        },
      });
      habits.push(habit);
    }

    const today = new Date();
    for (const habit of habits) {
      for (let d = 0; d < 45; d++) {
        const date = subDays(today, d);
        const shouldComplete = Math.random() > 0.35;
        if (shouldComplete) {
          await prisma.habitEntry.create({
            data: {
              habitId: habit.id,
              date: new Date(format(date, "yyyy-MM-dd")),
              completed: true,
            },
          });
        }
      }
    }
  }

  console.log("Seed complete. Login with demo@dially.app / demo1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

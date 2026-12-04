import { hash } from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient({
  datasourceUrl: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
});
const emailSchema = z.string().email();

async function main() {
  const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD;

  if (!email || !emailSchema.safeParse(email).success || !password || password.length < 8) {
    throw new Error(
      "Set a valid SUPERADMIN_EMAIL and a SUPERADMIN_PASSWORD of at least 8 characters before seeding.",
    );
  }

  await prisma.adminUser.upsert({
    where: { email },
    create: {
      email,
      passwordHash: await hash(password, 12),
    },
    update: {},
  });

  console.log(`Superadmin is ready for ${email}.`);
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed the superadmin.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

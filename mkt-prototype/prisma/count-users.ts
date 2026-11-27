import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

prisma.user
  .count()
  .then((n) => {
    console.log(n);
    process.exit(0);
  })
  .catch(() => {
    console.log(0);
    process.exit(0);
  })
  .finally(() => prisma.$disconnect());

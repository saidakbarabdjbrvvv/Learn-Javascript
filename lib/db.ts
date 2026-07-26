import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// Warm up the database connection on first import (prevents cold start delay)
prisma.$connect().catch(() => {
  // Connection will be retried lazily on first query if this fails
});

export default prisma;

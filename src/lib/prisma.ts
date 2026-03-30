import { PrismaClient } from "@prisma/client";

// Reuse the same instance across serverless function calls (prevents connection exhaustion)
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

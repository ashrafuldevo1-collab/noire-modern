import { PrismaClient } from '@prisma/client'
import { resolveDatabaseUrl } from '@/lib/db-url'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

/**
 * Resolve the effective datasource URL.
 * - Local dev: DATABASE_URL from .env (existing file used directly).
 * - Serverless (Vercel): falls back to the bundled demo database and uses a
 *   writable /tmp copy. Attach a hosted PostgreSQL DATABASE_URL for a
 *   persistent production database — it is passed through untouched.
 */
const resolvedUrl = resolveDatabaseUrl(process.env.DATABASE_URL)

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(resolvedUrl ? { datasources: { db: { url: resolvedUrl } } } : {}),
    log: ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db

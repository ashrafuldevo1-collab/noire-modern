/**
 * NOIRÉ — Database URL resolution.
 *
 * Zero-dependency module (no Prisma import) so it can be unit-tested and
 * reused by build scripts.
 *
 * Behavior:
 *  - PostgreSQL / MySQL URLs are passed through untouched (hosted production DB).
 *  - SQLite `file:` URLs are resolved to an existing file. Candidates, in order:
 *      1. the configured DATABASE_URL path (absolute or relative to cwd)
 *      2. `<cwd>/db/custom.db` (the bundled demo database shipped with the repo)
 *  - On serverless/ephemeral hosts (Vercel & similar) the filesystem is
 *    read-only except /tmp. SQLite needs a writable location (journal files),
 *    so the resolved file is copied to /tmp once per instance and that copy's
 *    URL is returned. This makes the bundled demo database actually work on
 *    serverless — reads are fully functional; writes live per-instance (demo
 *    mode). Attach a hosted PostgreSQL DATABASE_URL for persistent writes.
 */

import fs from "fs";
import path from "path";

const SERVERLESS = !!(
  process.env.VERCEL ||
  process.env.AWS_LAMBDA_FUNCTION_NAME ||
  process.env.NETLIFY ||
  process.env.NOW_BUILDER
);

export function isServerlessRuntime(): boolean {
  return SERVERLESS;
}

/** Candidate absolute paths for a `file:` style URL or the bundled default. */
function candidates(explicit?: string | null): string[] {
  const list: string[] = [];
  if (explicit) {
    const p = explicit.startsWith("file:") ? explicit.slice(5) : explicit;
    if (p) {
      list.push(path.isAbsolute(p) ? p : path.resolve(process.cwd(), p));
      // Prisma resolves relative SQLite paths against prisma/ — try that too.
      list.push(path.resolve(process.cwd(), "prisma", p));
    }
  }
  list.push(path.resolve(process.cwd(), "db", "custom.db"));
  return [...new Set(list)];
}

function firstExisting(cands: string[]): string | null {
  for (const c of cands) {
    try {
      if (fs.existsSync(c) && fs.statSync(c).isFile() && fs.statSync(c).size > 0) return c;
    } catch {
      // ignore
    }
  }
  return null;
}

/**
 * Copy a SQLite file into /tmp (writable) if we're on a read-only host.
 * Returns the new `file:` URL, or null when the copy is impossible.
 */
function serverlessCopy(src: string): string | null {
  try {
    const targetDir = process.env.TMPDIR || "/tmp";
    const target = path.join(targetDir, "noire-demo.db");
    if (
      !fs.existsSync(target) ||
      fs.statSync(target).size !== fs.statSync(src).size
    ) {
      // Atomic copy: write to a temp name, then rename.
      const staging = `${target}.${process.pid}.tmp`;
      fs.copyFileSync(src, staging);
      fs.renameSync(staging, target);
    }
    return `file:${target}`;
  } catch {
    return null;
  }
}

/**
 * Resolve the effective database URL.
 * Returns a `file:` or standard connection URL, or null when nothing exists.
 */
export function resolveDatabaseUrl(envUrl?: string | null): string | null {
  // Hosted databases: pass through unchanged.
  if (envUrl && !envUrl.startsWith("file:")) return envUrl;

  const existing = firstExisting(candidates(envUrl));
  if (!existing) return null;

  if (SERVERLESS) {
    // Writable location required for SQLite journal files.
    const copied = serverlessCopy(existing);
    if (copied) return copied;
  }
  return `file:${existing}`;
}

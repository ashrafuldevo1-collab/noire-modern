/**
 * NOIRÉ — Build-time preparation for serverless deployments (Vercel).
 *
 * The build environment has a writable filesystem, so this script:
 *   1. runs `prisma generate` (safety net if postinstall did not run)
 *   2. creates/refreshes db/custom.db from the Prisma schema
 *   3. seeds the demo content (idempotent)
 *
 * The resulting file is bundled into the serverless functions via
 * `outputFileTracingIncludes` in next.config.ts and copied to /tmp at
 * runtime by src/lib/db-url.ts. On Vercel this runs before `next build`
 * through the `vercel-build` package script.
 *
 * Locally this is a no-op equivalent to `db:push` + seed (both idempotent).
 */

import { execSync } from "child_process";
import fs from "fs";
import path from "path";

const cwd = process.cwd();
const dbFile = path.join(cwd, "db", "custom.db");

function run(cmd: string) {
  console.log(`$ ${cmd}`);
  execSync(cmd, { stdio: "inherit", env: process.env });
}

// SQLite needs an absolute file URL (Prisma resolves relative ones against prisma/).
process.env.DATABASE_URL = `file:${dbFile}`;

fs.mkdirSync(path.dirname(dbFile), { recursive: true });

run("bunx --yes prisma generate");
run("bunx --yes prisma db push --accept-data-loss --skip-generate");
run("bun scripts/seed.ts");

if (!fs.existsSync(dbFile)) {
  console.error("prepare-build failed: db/custom.db was not created");
  process.exit(1);
}
console.log(`✓ database ready at ${dbFile} (${fs.statSync(dbFile).size} bytes)`);

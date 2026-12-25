// Start command for a hosted server (Railway, a VPS…):
//   node scripts/prod-start.mjs
// Brings the database schema up to date, adds the starter content only when there are no accounts
// yet, then starts Next.js on $PORT. Needs DATABASE_URL, SESSION_SECRET and, for uploads on a
// persistent disk, UPLOAD_DIR (e.g. DATABASE_URL=file:/data/wat.db, UPLOAD_DIR=/data/uploads).
import { execSync, spawn } from "node:child_process";
import { mkdirSync } from "node:fs";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  console.error("SESSION_SECRET must be set (32+ characters)");
  process.exit(1);
}
if (process.env.UPLOAD_DIR) mkdirSync(process.env.UPLOAD_DIR, { recursive: true });
const dbFile = process.env.DATABASE_URL?.match(/^file:(\/.+)\/[^/]+$/)?.[1];
if (dbFile) mkdirSync(dbFile, { recursive: true });

run("npx prisma db push --skip-generate");

const { PrismaClient } = await import("@prisma/client");
const prisma = new PrismaClient();
const users = await prisma.user.count();
await prisma.$disconnect();
if (users === 0) {
  run("npx tsx prisma/seed.ts");
  console.log("Starter content added. Sign in as owner@watpamahachai.test and change the password at once.");
}

const port = process.env.PORT || "3030";
const child = spawn("npx", ["next", "start", "-p", port, "-H", "0.0.0.0"], { stdio: "inherit" });
for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => child.kill(sig));
child.on("exit", (code) => process.exit(code ?? 0));

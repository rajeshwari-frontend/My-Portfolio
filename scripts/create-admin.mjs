import "dotenv/config";
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import pg from "pg";
import { z } from "zod";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

async function credentials() {
  if (!process.stdin.isTTY) throw new Error("Use an interactive terminal.");
  let hidden = false;
  const output = new Writable({
    write(chunk, encoding, done) {
      if (!hidden) process.stdout.write(chunk);
      done();
    },
  });
  const prompt = createInterface({
    input: process.stdin,
    output,
    terminal: true,
  });
  try {
    const email = z
      .email()
      .safeParse((await prompt.question("Admin email: ")).trim().toLowerCase());
    if (!email.success) throw new Error("Invalid email.");
    process.stdout.write("Password (at least 15 characters, hidden): ");
    hidden = true;
    const password = await prompt.question("");
    process.stdout.write("\nConfirm password: ");
    const confirm = await prompt.question("");
    if (password.length < 15 || password.length > 256 || password !== confirm)
      throw new Error("Passwords must match and contain 15–256 characters.");
    return { email: email.data, password };
  } finally {
    prompt.close();
    process.stdout.write("\n");
  }
}

async function create() {
  if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL first.");
  const { email, password } = await credentials();
  const salt = randomBytes(16);
  const hash = await promisify(scrypt)(password, salt, 64, {
    N: 131072,
    r: 8,
    p: 1,
    maxmem: 256 * 1024 * 1024,
  });
  const encoded = [
    "scrypt",
    131072,
    8,
    1,
    salt.toString("hex"),
    hash.toString("hex"),
  ].join("$");
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  try {
    await db.connect();
    const result = await db.query(
      `INSERT INTO "User" ("id","email","passwordHash","updatedAt")
 SELECT $1,$2,$3,NOW() WHERE NOT EXISTS (SELECT 1 FROM "User") ON CONFLICT DO NOTHING`,
      ["initial-admin", email, encoded],
    );
    console.log(
      result.rowCount ? "Initial admin created." : "An admin already exists.",
    );
  } catch {
    throw new Error(
      "Database operation failed. Check your connection and migrations.",
    );
  } finally {
    await db.end();
  }
}
create().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

import pg from "pg";
import { randomBytes, scryptSync } from "node:crypto";
export default async function setup() {
  const c = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  try {
    const { rows } = await c.query("SELECT current_database() AS name");
    if (rows[0].name !== "portfolio_test")
      throw new Error("Expected isolated test database");
    await c.query(
      'TRUNCATE "RateLimit","User","ContactMessage","Profile","Skill","Experience","Project" CASCADE',
    );
    const password = randomBytes(24).toString("hex"),
      salt = randomBytes(16);
    process.env.TEST_PASSWORD = password;
    const hash = scryptSync(password, salt, 64, {
      N: 131072,
      r: 8,
      p: 1,
      maxmem: 256 * 1024 * 1024,
    });
    await c.query(
      'INSERT INTO "User" (id,email,"passwordHash","updatedAt") VALUES ($1,$2,$3,now())',
      [
        "test",
        "test@example.com",
        [
          "scrypt",
          131072,
          8,
          1,
          salt.toString("hex"),
          hash.toString("hex"),
        ].join("$"),
      ],
    );
    await c.query(
      `INSERT INTO "Profile" (id,name,role,intro,about,background,summary,"seoTitle","seoDescription","updatedAt") VALUES ('profile','Test','Test','Test','Test','Test','Test','Test','Test',now())`,
    );
  } finally {
    await c.end();
  }
}

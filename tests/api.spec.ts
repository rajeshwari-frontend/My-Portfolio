import { test, expect } from "@playwright/test";
import "dotenv/config";
import pg from "pg";
test("invalid input and private endpoints", async ({ request }) => {
  expect((await request.get("/api/admin/messages")).status()).toBe(401);
  expect((await request.get("/api/projects/invalid")).status()).toBe(400);
  expect(
    (
      await request.post("/api/contact", { data: { email: "invalid" } })
    ).status(),
  ).toBe(422);
  expect((await request.post("/api/projects", { data: {} })).status()).toBe(
    405,
  );
});
test("read collections and persist one contact message", async ({
  request,
}) => {
  test.skip(
    process.env.TEST_LOCAL_DB !== "1" ||
      !process.env.DATABASE_URL?.startsWith("postgresql://portfolio_app:") ||
      new URL(process.env.DATABASE_URL).hostname !== "127.0.0.1",
    "Local database only",
  );
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const subject = "Test " + crypto.randomUUID();
  try {
    for (const path of ["projects", "experience", "skills"]) {
      const res = await request.get("/api/" + path);
      expect(res.status()).toBe(200);
      expect(Array.isArray((await res.json()).data)).toBe(true);
    }
    const res = await request.post("/api/contact", {
      data: {
        name: "Test",
        email: "test@example.com",
        subject,
        message: "Test submission",
      },
    });
    expect(res.status()).toBe(201);
    const { data } = await res.json();
    expect(
      (
        await client.query(
          'SELECT "read" FROM "ContactMessage" WHERE id=$1 AND subject=$2',
          [data.id, subject],
        )
      ).rows,
    ).toEqual([{ read: false }]);
  } finally {
    await client.query(
      'DELETE FROM "ContactMessage" WHERE subject=$1 AND email=$2',
      [subject, "test@example.com"],
    );
    await client.end();
  }
});

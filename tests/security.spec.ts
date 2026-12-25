import { test, expect, type APIRequestContext } from "@playwright/test";
import pg from "pg";

async function login(
  request: APIRequestContext,
  email = "test@example.com",
  password = process.env.TEST_PASSWORD!,
) {
  const { csrfToken } = await (await request.get("/api/auth/csrf")).json();
  return request.post("/api/auth/callback/credentials", {
    form: { csrfToken, email, password, json: "true" },
  });
}
test("admin pages and writes require an active session", async ({
  page,
  playwright,
}) => {
  const api = page.request;
  await page.goto("/admin/messages");
  await expect(
    page.getByRole("heading", { name: "Admin sign in" }),
  ).toBeVisible();
  for (const path of [
    "/api/profile",
    "/api/settings",
    "/api/experience/a",
    "/api/projects/a",
    "/api/skills/a",
    "/api/admin/messages/a",
  ]) {
    expect((await api.patch(path)).status()).toBe(401);
  }
  expect((await login(api)).ok()).toBeTruthy();
  expect((await api.get("/api/admin/messages")).status()).toBe(200);
  expect(
    (
      await api.patch("/api/profile", {
        headers: {
          "x-portfolio-action": "edit",
          Origin: "https://example.com",
        },
      })
    ).status(),
  ).toBe(403);
  const session = await (await api.get("/api/auth/session")).json();
  expect(Date.parse(session.expires) - Date.now()).toBeCloseTo(
    8 * 3600 * 1000,
    -5,
  );
  expect(session.user).toEqual({ email: "test@example.com" });
  expect(Object.keys(session).sort()).toEqual(["expires", "user"]);
  const second = await playwright.request.newContext({
    baseURL: "http://127.0.0.1:3217",
  });
  try {
    await login(second);
    expect((await api.get("/api/admin/messages")).status()).toBe(401);
    expect((await second.get("/api/admin/messages")).status()).toBe(200);
    const client = new pg.Client({
      connectionString: process.env.DATABASE_URL,
    });
    await client.connect();
    try {
      await client.query(
        `UPDATE "User" SET "sessionExpires"=(NOW() AT TIME ZONE 'UTC') - INTERVAL '1 minute' WHERE id='test'`,
      );
    } finally {
      await client.end();
    }
    expect((await second.get("/api/admin/messages")).status()).toBe(401);
  } finally {
    await second.dispose();
  }
});
test("login attempts are limited without revealing account existence", async ({
  request,
}) => {
  for (let i = 0; i < 5; i++) {
    const res = await login(request, "unknown@example.com", "invalid");
    expect((await res.json()).url).toContain("CredentialsSignin");
  }
  expect(
    (await (await login(request, "UNKNOWN@example.com", "invalid")).json()).url,
  ).toContain("LoginLimited");
  expect((await request.get("/api/admin/messages")).status()).toBe(401);
});
test("sixth contact submission receives retry instructions", async ({
  request,
}) => {
  const data = {
    name: "Limit",
    email: "limit@example.com",
    subject: "Limits",
    message: "Test",
  };
  const responses = await Promise.all(
    Array.from({ length: 6 }, () => request.post("/api/contact", { data })),
  );
  expect(responses.filter((r) => r.status() === 201)).toHaveLength(5);
  const limited = responses.find((r) => r.status() === 429);
  expect(Number(limited?.headers()["retry-after"])).toBeGreaterThan(0);
});

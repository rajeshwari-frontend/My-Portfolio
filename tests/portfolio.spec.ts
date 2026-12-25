import sharp from "sharp";
import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.goto("/admin");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Password").fill(process.env.TEST_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Sign out")).toBeVisible({ timeout: 15000 });
});
test("database project lifecycle", async ({ page }) => {
  await page.goto("/admin/projects");
  await page.getByText("+ Add project").click();
  await page.getByLabel("Project title").fill("Temporary test");
  await page.getByLabel("Description").fill("For browser verification only");
  await page.getByLabel("Technologies").fill("React");
  const buffer = await sharp({
    create: { width: 32, height: 20, channels: 3, background: "white" },
  })
    .jpeg()
    .toBuffer();
  await page
    .getByLabel("Upload image")
    .setInputFiles({ name: "project.jpg", mimeType: "image/jpeg", buffer });
  await expect(page.locator('input[name="image"]')).toHaveValue(/\.webp$/);
  await page.getByLabel("Featured").selectOption("Yes");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Temporary test")).toBeVisible();
  await page.getByText("View portfolio").click();
  await page.getByText("View project", { exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Temporary test" }),
  ).toBeVisible();
  await expect(page).toHaveTitle("Temporary test");
  await expect(page.getByRole("img", { name: "Temporary test" })).toBeVisible();
  expect(await (await page.request.get("/sitemap.xml")).text()).toContain(
    page.url(),
  );
  await page.goto("/admin/projects");
  await page.getByText("Edit", { exact: true }).click();
  await page.getByLabel("Project title").fill("Updated title");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Updated title")).toBeVisible();
  await page.getByText("Delete", { exact: true }).click();
  await page.getByText("Confirm deletion").click();
  await expect(page.getByText("No projects yet.")).toBeVisible();
});
test("mobile contact and inbox", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  await page.getByText("Send message").click();
  await expect(page.getByText("Email is required")).toBeVisible();
  await page.locator('[name="name"]').fill("Test");
  await page.locator('[name="email"]').fill("demo@example.com");
  await page.locator('[name="subject"]').fill("Test subject");
  await page.locator('[name="message"]').fill("Preview content");
  await page.getByText("Send message").click();
  await expect(
    page.getByText("Thank you. Your message was received."),
  ).toBeVisible();
  await page.goto("/admin/messages");
  await expect(page.getByText("Test subject")).toBeVisible();
  await page.getByText("View", { exact: true }).click();
  await page.getByText("Mark as read").click();
  await page.getByText("Unread only").click();
  await expect(page.getByText("No matching records.")).toBeVisible();
});
test("profile survives reload and updates public page", async ({ page }) => {
  await page.goto("/admin/profile");
  const name = page.locator('[name="name"]');
  await expect(name).toHaveValue("Test");
  await name.fill("Preview name");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Changes saved.")).toBeVisible();
  await page.reload();
  await expect(name).toHaveValue("Preview name");
  await page.getByText("View portfolio").click();
  await expect(page.locator("h1")).toContainText("Preview name");
});

test("skill and experience CRUD, settings and logout", async ({ page }) => {
  const api = page.request;
  const headers = { "x-portfolio-action": "edit" };
  for (const [path, data, edit] of [
    [
      "skills",
      { name: "Test", category: "Frontend", level: "42", icon: "Code" },
      { level: "85" },
    ],
    [
      "experience",
      {
        company: "Test",
        title: "Test",
        description: "Text",
        current: "Yes",
        start: "2025-01",
      },
      { current: "No", end: "2026-01" },
    ],
  ] as const) {
    const url = "/api/" + path;
    const result = await api.post(url, { headers, data });
    expect(result.status()).toBe(201);
    const item = url + "/" + (await result.json()).data.id;
    expect(
      (await api.patch(item, { headers, data: { ...data, ...edit } })).status(),
    ).toBe(200);
    const saved = (await (await api.get(item)).json()).data;
    if (path === "skills") expect(saved.level).toBe(85);
    else expect(saved.current).toBe(false);
    expect((await api.delete(item, { headers })).ok()).toBeTruthy();
    expect((await api.get(item)).status()).toBe(404);
  }
  expect(
    (
      await api.patch("/api/settings", {
        headers,
        data: { title: "Updated SEO", description: "Test" },
      })
    ).ok(),
  ).toBeTruthy();
  await page.goto("/");
  await expect(page).toHaveTitle("Updated SEO");
  await page.goto("/admin");
  await page.getByText("Sign out").click();
  await expect(page.getByLabel("Password")).toBeVisible();
  expect((await api.get("/api/admin/messages")).status()).toBe(401);
});

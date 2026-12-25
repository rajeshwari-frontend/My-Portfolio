import { test, expect } from "@playwright/test";
test("preview project lifecycle", async ({ page }) => {
  await page.goto("/admin/projects");
  await page.getByText("+ Add project").click();
  await page.getByLabel("Project title").fill("Temporary test");
  await page.getByLabel("Description").fill("For browser verification only");
  await page.getByLabel("Technologies").fill("React");
  await page.getByLabel("Featured").selectOption("Yes");
  await page.getByText("Save changes").click();
  await expect(page.getByText("Temporary test")).toBeVisible();
  await page.getByText("View portfolio").click();
  await page.getByText("View project", { exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Temporary test" }),
  ).toBeVisible();
  await page.goto("/admin/projects");
  await page.getByText("Edit", { exact: true }).click();
  await page.getByLabel("Project title").fill("Updated title");
  await page.getByText("Save changes").click();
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
  await page.getByText("Send preview message").click();
  await expect(page.getByText("Email is required")).toBeVisible();
  await page.locator('[name="name"]').fill("Test");
  await page.locator('[name="email"]').fill("demo@example.com");
  await page.locator('[name="subject"]').fill("Test subject");
  await page.locator('[name="message"]').fill("Preview content");
  await page.getByText("Send preview message").click();
  await page.getByText("Preview inbox ↗").click();
  await expect(page.getByText("Test subject")).toBeVisible();
  await page.getByText("View", { exact: true }).click();
  await page.getByText("Mark as read").click();
  await page.getByText("Unread only").click();
  await expect(page.getByText("No matching records.")).toBeVisible();
});
test("profile survives reload and updates public page", async ({ page }) => {
  await page.goto("/admin/profile");
  const name = page.locator('[name="name"]');
  await name.fill("Preview name");
  await page.getByText("Save changes").click();
  await expect(page.getByText("Preview updated.")).toBeVisible();
  await page.reload();
  await expect(name).toHaveValue("Preview name");
  await page.getByText("View portfolio").click();
  await expect(page.locator("h1")).toContainText("Preview name");
});

import { test, expect } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";

test("public metadata and restricted uploads", async ({ request }) => {
  expect((await request.post("/api/admin/upload")).status()).toBe(401);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("Sitemap: http://127.0.0.1:3217/sitemap.xml");
  expect((await request.get("/admin")).headers()["x-robots-tag"]).toContain(
    "noindex",
  );
});

test("upload, publish and remove a photo and PDF", async ({ page }) => {
  await page.goto("/admin/profile");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Password").fill(process.env.TEST_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Sign out")).toBeVisible({ timeout: 15000 });
  const api = page.request;
  const headers = { "x-portfolio-action": "edit" };
  for (const type of ["application/pdf", "image/png"]) {
    const res = await api.post("/api/admin/upload", {
      headers: { ...headers, "content-type": type },
      data: Buffer.from("not a file"),
    });
    expect(res.status()).toBe(422);
  }
  const png = await sharp({
    create: { width: 16, height: 16, channels: 3, background: "white" },
  })
    .png()
    .toBuffer();
  const pdf = await PDFDocument.create();
  pdf.addPage();
  const image = page.locator('input[name="image"]'),
    resume = page.locator('input[name="resume"]');
  await page.getByLabel("Upload image").setInputFiles({
    name: "portrait.png",
    mimeType: "image/png",
    buffer: png,
  });
  await expect(image).toHaveValue(/\.webp$/);
  await page.locator('input[accept="application/pdf"]').setInputFiles({
    name: "resume.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  });
  await expect(resume).toHaveValue(/\.pdf$/);
  const linkedin = page.locator('input[name="linkedin"]');
  await linkedin.fill("www.linkedin.com/in/test-profile");
  const photo = await image.inputValue(),
    file = await resume.inputValue();
  expect((await api.get(file)).status()).toBe(404);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Changes saved.")).toBeVisible();
  expect((await api.get(photo)).headers()["content-type"]).toBe("image/webp");
  expect((await api.get(file)).headers()["content-disposition"]).toContain(
    "attachment",
  );
  await page.goto("/");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "http://127.0.0.1:3217" + photo,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "http://127.0.0.1:3217/",
  );
  await page.goto("/admin/profile");
  await expect(linkedin).toHaveValue(
    "https://www.linkedin.com/in/test-profile",
  );
  await image.fill("");
  await resume.fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Changes saved.")).toBeVisible();
  expect((await api.get(photo)).status()).toBe(404);
  expect((await api.get(file)).status()).toBe(404);
});

test("keyboard navigation and mobile layout", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByText("Skip to content")).toBeFocused();
  const button = page.getByRole("button", { name: "Toggle navigation" });
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await page
    .getByRole("navigation", { name: "Mobile" })
    .getByText("Contact")
    .click();
  await expect(button).toHaveAttribute("aria-expanded", "false");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});

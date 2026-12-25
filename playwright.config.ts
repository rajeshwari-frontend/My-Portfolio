import { randomBytes } from "node:crypto";
import { defineConfig } from "@playwright/test";
import { config } from "dotenv";
config({ path: ".local/test.env", override: true, quiet: true });
const database = new URL(process.env.DATABASE_URL ?? "http://invalid");
if (
  database.hostname !== "127.0.0.1" ||
  database.pathname !== "/portfolio_test" ||
  database.search
)
  throw new Error(
    "Set up the dedicated local portfolio_test database. See DATABASE.md.",
  );
export default defineConfig({
  globalSetup: "./tests/setup.ts",
  workers: 1,
  testDir: "tests",
  timeout: 60000,
  use: { channel: "chrome", baseURL: "http://127.0.0.1:3217" },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3217",
    url: "http://127.0.0.1:3217",
    timeout: 90000,
    env: {
      DATABASE_URL: database.href,
      TEST_MEDIA: "1",
      SUPABASE_URL: "",
      SUPABASE_STORAGE_KEY: "",
      SUPABASE_BUCKET: "",
      NEXTAUTH_URL: "http://127.0.0.1:3217",
      NEXTAUTH_SECRET: randomBytes(48).toString("base64url"),
    },
  },
});

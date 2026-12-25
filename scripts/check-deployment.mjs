import "dotenv/config";
import pg from "pg";

function required(key) {
  const value = process.env[key]?.trim();
  if (!value) throw Error("Set " + key);
  return value;
}
async function check() {
  const origin = required("NEXTAUTH_URL");
  const site = new URL(origin);
  if (
    site.protocol !== "https:" ||
    site.origin !== origin ||
    ["localhost", "127.0.0.1"].includes(site.hostname)
  )
    throw Error(
      "Set NEXTAUTH_URL to the public HTTPS origin without a trailing slash",
    );
  if (required("NEXTAUTH_SECRET").length < 32)
    throw Error("Generate a new production NEXTAUTH_SECRET");
  const url = required("SUPABASE_URL");
  if (!/^https:\/\/[\w-]+\.supabase\.co\/?$/.test(url))
    throw Error("Use the HTTPS Supabase project URL");
  const key = required("SUPABASE_STORAGE_KEY");
  const bucket = required("SUPABASE_BUCKET");
  if (!/^[-\w]+$/.test(bucket)) throw Error("Invalid bucket name");
  const headers = { apikey: key };
  if (!key.startsWith("sb_secret_")) headers.Authorization = "Bearer " + key;
  const response = await fetch(new URL("/storage/v1/bucket/" + bucket, url), {
    headers,
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok || (await response.json()).public !== false)
    throw Error("Check private bucket access");
  const client = new pg.Client({
    connectionString: required("DATABASE_URL"),
    connectionTimeoutMillis: 8000,
  });
  try {
    await client.connect();
    const { rows } = await client.query(
      `SELECT current_database() AS name, EXISTS(SELECT 1 FROM "User") AS admin, EXISTS(SELECT 1 FROM "Profile") AS profile`,
    );
    if (rows[0].name === "portfolio_test" || !rows[0].admin || !rows[0].profile)
      throw Error("Check production database, admin and profile");
  } finally {
    await client.end();
  }
  console.log(
    "Origin, secret length, private bucket and database records checked.",
  );
}
check().catch((error) => {
  console.error(
    /^(Check |Invalid bucket|Set |Use the HTTPS|Generate a new)/.test(
      error.message,
    )
      ? error.message
      : "Check database and storage connectivity.",
  );
  process.exitCode = 1;
});

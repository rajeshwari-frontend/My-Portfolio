import { createHmac } from "node:crypto";
import { db } from "./prisma/client";

type Scope = "login" | "contact";
const limits = {
  login: { total: 30, email: 5 },
  contact: { total: 60, email: 5 },
};

// One atomic upsert prevents concurrent requests from sharing a free slot.
async function consume(key: string, limit: number) {
  const rows = await db().$queryRaw<{ retry: number }[]>`
 INSERT INTO "RateLimit" ("key","hits","expires")
 VALUES (${key},1, NOW()+interval '15 minutes')
 ON CONFLICT ("key") DO UPDATE SET
 "hits"=CASE WHEN "RateLimit"."expires" <= NOW() THEN 1 ELSE LEAST("RateLimit"."hits"+1,${limit}::int+1) END,
 "expires"=CASE WHEN "RateLimit"."expires" <= NOW() THEN NOW()+interval '15 minutes' ELSE "RateLimit"."expires" END
 RETURNING CASE WHEN "hits" > ${limit}::int THEN CEIL(EXTRACT(EPOCH FROM "expires"-NOW()))::int ELSE 0 END AS retry`;
  return rows[0].retry;
}

export async function throttle(scope: Scope, email: string) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("Missing NEXTAUTH_SECRET");
  const total = await consume(scope, limits[scope].total);
  if (total) return total;
  await db().rateLimit.deleteMany({ where: { expires: { lte: new Date() } } });
  return consume(emailKey(scope, email, secret), limits[scope].email);
}
function emailKey(scope: Scope, email: string, secret: string) {
  return (
    scope +
    ":" +
    createHmac("sha256", secret)
      .update(email.trim().toLowerCase())
      .digest("hex")
  );
}

export async function resetLogin(email: string) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (secret)
    await db().rateLimit.deleteMany({
      where: { key: emailKey("login", email, secret) },
    });
}

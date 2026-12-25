import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { db } from "@/lib/prisma/client";

export const cookieName = "portfolio-session";
export function digest(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
export async function admin() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  return db().user.findFirst({
    where: { sessionDigest: digest(token), sessionExpires: { gt: new Date() } },
    select: { id: true },
  });
}

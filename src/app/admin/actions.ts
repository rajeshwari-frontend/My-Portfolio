"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { scrypt, randomBytes, timingSafeEqual } from "node:crypto";

import { db } from "@/lib/prisma/client";
import { cookieName, digest } from "@/lib/admin";
import { z } from "zod";

export async function signIn(_: string, form: FormData) {
  const parsed = z
    .object({ email: z.email(), password: z.string().min(1).max(256) })
    .safeParse(Object.fromEntries(form));
  const invalid = "Check your email and password.";
  if (!parsed.success) return invalid;
  const user = await db().user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });
  if (!user) return invalid;
  const [scheme, n, r, p, salt, hash] = user.passwordHash.split("$");
  if (
    scheme !== "scrypt" ||
    n !== "131072" ||
    r !== "8" ||
    p !== "1" ||
    !salt ||
    !hash
  )
    return invalid;
  const actual = await new Promise<Buffer>((resolve, reject) =>
    scrypt(
      parsed.data.password,
      Buffer.from(salt, "hex"),
      64,
      { N: 131072, r: 8, p: 1, maxmem: 256 * 1024 * 1024 },
      (error, key) => (error ? reject(error) : resolve(key)),
    ),
  );
  const expected = Buffer.from(hash, "hex");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual))
    return invalid;
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 8 * 3600000);
  await db().user.update({
    where: { id: user.id },
    data: { sessionDigest: digest(token), sessionExpires: expires },
  });
  const host = (await headers()).get("host") ?? "";
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host),
    path: "/",
    expires,
  });
  return "";
}
export async function signOut() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token)
    await db().user.updateMany({
      where: { sessionDigest: digest(token) },
      data: { sessionDigest: null, sessionExpires: null },
    });
  jar.delete(cookieName);
  redirect("/admin");
}

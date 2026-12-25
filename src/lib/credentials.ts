import { scrypt, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { db } from "./prisma/client";
import { throttle, resetLogin } from "./rate-limit";

const credentials = z.object({
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email())
    .transform((s) => s.toLowerCase()),
  password: z.string().min(1).max(256),
});
let running = 0;
export async function verifyAdmin(input: unknown) {
  const parsed = credentials.safeParse(input);
  if (!parsed.success) return null;
  const { email, password } = parsed.data;
  if ((await throttle("login", email)) || running >= 2)
    throw new Error("LoginLimited");
  running++;
  try {
    const user = await db().user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });
    const parts =
      /^scrypt\$131072\$8\$1\$([a-f0-9]{32})\$([a-f0-9]{128})$/.exec(
        user?.passwordHash ?? "",
      );
    // Keep the same scrypt workload for unknown accounts.
    const salt = parts ? Buffer.from(parts[1], "hex") : Buffer.alloc(16);
    const expected = parts ? Buffer.from(parts[2], "hex") : Buffer.alloc(64);
    const actual = await new Promise<Buffer>((resolve, reject) =>
      scrypt(
        password,
        salt,
        64,
        { N: 131072, r: 8, p: 1, maxmem: 256 * 1024 * 1024 },
        (err, key) => (err ? reject(err) : resolve(key)),
      ),
    );
    if (!timingSafeEqual(actual, expected) || !user || !parts) return null;
    await resetLogin(email);
    return { id: user.id };
  } finally {
    running--;
  }
}

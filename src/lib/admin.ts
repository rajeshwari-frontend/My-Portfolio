import { getServerSession, type NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { createHash, randomBytes } from "node:crypto";
import { db } from "./prisma/client";
import { verifyAdmin } from "./credentials";

const lifetime = 8 * 60 * 60;
function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: "/admin", error: "/admin" },
  session: { strategy: "jwt", maxAge: lifetime },
  providers: [
    Credentials({
      credentials: { email: { type: "email" }, password: { type: "password" } },
      async authorize(input) {
        try {
          return await verifyAdmin(input);
        } catch (error) {
          if (error instanceof Error && error.message === "LoginLimited")
            throw error;
          throw new Error("LoginUnavailable");
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const nonce = randomBytes(32).toString("hex");
        await db().user.update({
          where: { id: user.id },
          data: {
            sessionDigest: digest(nonce),
            sessionExpires: new Date(Date.now() + lifetime * 1000),
          },
        });
        return { sub: user.id, nonce };
      }
      return token;
    },
    async session({ token }) {
      // The database expiry is absolute even when Auth.js refreshes its cookie.
      if (token.sub && typeof token.nonce === "string") {
        const active = await db().user.findFirst({
          where: {
            id: token.sub,
            sessionDigest: digest(token.nonce),
            sessionExpires: { gt: new Date() },
          },
          select: { email: true, sessionExpires: true },
        });
        if (active?.sessionExpires)
          return {
            user: { email: active.email },
            expires: active.sessionExpires.toISOString(),
          };
      }
      return { expires: new Date(0).toISOString() };
    },
  },
  events: {
    async signOut(event) {
      if ("token" in event && typeof event.token?.nonce === "string") {
        await db().user.updateMany({
          where: { sessionDigest: digest(event.token.nonce) },
          data: { sessionDigest: null, sessionExpires: null },
        });
      }
    },
  },
};
export async function admin() {
  const session = await getServerSession(authOptions);
  return session?.user?.email ? session.user : null;
}

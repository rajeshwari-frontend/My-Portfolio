"use client";
import { useActionState } from "react";
import { signIn } from "next-auth/react";
export function Login() {
  const [error, action, pending] = useActionState(
    async (_: string, form: FormData) => {
      try {
        const result = await signIn("credentials", {
          redirect: false,
          email: String(form.get("email")),
          password: String(form.get("password")),
        });
        if (result?.error === "LoginLimited")
          return "Too many attempts. Try again in 15 minutes.";
        if (result?.error === "CredentialsSignin")
          return "Check your email and password.";
        if (result?.ok && !result.error) {
          window.location.reload();
          return "";
        }
      } catch {}
      return "Unable to sign in. Please try again.";
    },
    "",
  );
  return (
    <main id="main" className="grid min-h-dvh place-items-center p-5">
      <form action={action} className="panel grid w-full max-w-md gap-5">
        <h1 className="text-3xl font-bold">Admin sign in</h1>
        <label>
          Email
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        {error && (
          <p role="alert" className="text-error">
            {error}
          </p>
        )}
        <button className="btn primary" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}

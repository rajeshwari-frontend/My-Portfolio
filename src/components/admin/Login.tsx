"use client";
import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";
export function Login() {
  const [error, action, pending] = useActionState(signIn, "");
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

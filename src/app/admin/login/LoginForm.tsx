"use client";

import { useActionState } from "react";
import { loginAction } from "../actions";
import { btnClass } from "@/components/ui";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, null as null | { error?: string });
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      </div>
      {state?.error ? <p className="text-sm text-danger">{state.error}</p> : null}
      <button className={btnClass("primary", "lg", "w-full")} disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

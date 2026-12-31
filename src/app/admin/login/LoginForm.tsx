"use client";

import { useActionState } from "react";
import { loginAction, loginCodeAction } from "../actions";
import { btnClass } from "@/components/ui";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, {});
  if (state.proof) return <CodeForm key={state.proof} proof={state.proof} next={next} />;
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
      {state.error ? <p role="alert" className="text-sm text-danger">{state.error}</p> : null}
      <button className={btnClass("primary", "lg", "w-full")} disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

function CodeForm({ proof, next }: { proof: string; next: string }) {
  const [state, action, pending] = useActionState(loginCodeAction, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="proof" value={proof} />
      <div>
        <label className="label" htmlFor="code">Code from your authenticator app</label>
        <input id="code" name="code" required autoFocus autoComplete="one-time-code" maxLength={12} className="input text-center text-xl tracking-[0.2em]" />
        <p className="mt-2 text-sm text-ink-500">Phone lost? Type one of your backup codes instead.</p>
      </div>
      {state.error ? <p role="alert" className="text-sm text-danger">{state.error}</p> : null}
      <button className={btnClass("primary", "lg", "w-full")} disabled={pending}>{pending ? "Checking…" : "Continue"}</button>
      <button type="button" onClick={() => location.reload()} className="w-full text-sm text-ink-500 underline">Start again</button>
    </form>
  );
}

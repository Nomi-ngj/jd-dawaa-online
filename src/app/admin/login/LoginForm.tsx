"use client";

import { useActionState } from "react";
import { loginAction, loginCodeAction } from "../actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, {});
  if (state.proof) return <CodeForm key={state.proof} proof={state.proof} next={next} />;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label className="mb-1.5 block text-sm font-medium" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="glass-input" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="glass-input" />
      </div>
      {state.error ? <p role="alert" className="glass-error text-sm">{state.error}</p> : null}
      <button className={"glass-button"} disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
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
        <label className="mb-1.5 block text-sm font-medium" htmlFor="code">Code from your authenticator app</label>
        <input id="code" name="code" required autoFocus autoComplete="one-time-code" maxLength={12} className="glass-input text-center text-xl tracking-[0.2em]" />
        <p className="mt-2 text-sm text-white/75">Phone lost? Type one of your backup codes instead.</p>
      </div>
      {state.error ? <p role="alert" className="glass-error text-sm">{state.error}</p> : null}
      <button className={"glass-button"} disabled={pending}>{pending ? "Checking…" : "Continue"}</button>
      <button type="button" onClick={() => location.reload()} className="w-full text-sm text-white/75 underline">Start again</button>
    </form>
  );
}

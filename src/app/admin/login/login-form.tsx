"use client";

import { useActionState } from "react";
import { Loader2, Lock, Zap } from "lucide-react";
import { login } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="w-full max-w-sm space-y-4 rounded-3xl border border-border bg-surface p-6">
      <div className="flex items-center gap-2 font-display text-lg font-bold">
        <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-[#2F6BFF] to-[#7A3CFF] text-white">
          <Zap className="size-4.5 fill-white" />
        </span>
        Store admin
      </div>
      <label className="block space-y-1.5">
        <span className="text-sm text-muted">Password</span>
        <input
          name="password"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          className="w-full rounded-xl border border-border bg-bg px-4 py-3 outline-none focus:border-accent"
        />
      </label>
      {state.error && <p className="text-sm text-deal">{state.error}</p>}
      <button
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 font-semibold text-white hover:bg-accent-hover disabled:opacity-70"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />} Sign in
      </button>
    </form>
  );
}

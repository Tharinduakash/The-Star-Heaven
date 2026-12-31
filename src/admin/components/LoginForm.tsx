"use client";

import { useActionState } from "react";
import { loginAction, type FormState } from "@/app/admin/actions";
import { btnGold, inputClass, labelClass } from "./styles";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, {});
  return (
    <form action={action} className="mt-8 space-y-5" autoComplete="on">
      <div>
        <label htmlFor="email" className={labelClass}>Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" maxLength={200} className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" maxLength={200} className={inputClass} />
      </div>
      <div>
        <label htmlFor="code" className={labelClass}>Authenticator code</label>
        <input
          id="code"
          name="code"
          required
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={12}
          placeholder="6-digit code, or a recovery code"
          className={`${inputClass} tracking-[0.2em]`}
        />
      </div>
      {state.error && (
        <p role="alert" className="rounded-xl border border-orchid/40 bg-orchid/10 p-3 text-sm text-orchid">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${btnGold} w-full`}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

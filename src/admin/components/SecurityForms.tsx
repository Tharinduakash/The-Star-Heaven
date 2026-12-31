"use client";

import { useActionState } from "react";
import { changePasswordAction, revokeSessionsAction, type FormState } from "@/app/admin/actions";
import { btnGold, btnOutline, inputClass, labelClass } from "./styles";

export function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(changePasswordAction, {});
  return (
    <form action={action} className="mt-5 grid max-w-md gap-4">
      <input type="text" name="username" autoComplete="username" hidden readOnly />
      <div>
        <label htmlFor="current" className={labelClass}>Current password</label>
        <input id="current" name="current" type="password" required autoComplete="current-password" maxLength={200} className={inputClass} />
      </div>
      <div>
        <label htmlFor="next" className={labelClass}>New password</label>
        <input id="next" name="next" type="password" required minLength={12} maxLength={200} autoComplete="new-password" className={inputClass} />
      </div>
      <div>
        <label htmlFor="confirm" className={labelClass}>New password again</label>
        <input id="confirm" name="confirm" type="password" required minLength={12} maxLength={200} autoComplete="new-password" className={inputClass} />
      </div>
      <div>
        <label htmlFor="pw-code" className={labelClass}>Authenticator code</label>
        <input id="pw-code" name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={12} className={inputClass} />
      </div>
      {state.error && <p role="alert" className="text-sm text-orchid">{state.error}</p>}
      <button type="submit" disabled={pending} className={btnGold}>{pending ? "Changing…" : "Change password"}</button>
    </form>
  );
}

export function RevokeForm({ disabled }: { disabled: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(revokeSessionsAction, {});
  return (
    <form action={action} className="flex items-center gap-3">
      {state.message && <span className="text-xs text-gold-light">{state.message}</span>}
      <button type="submit" disabled={pending || disabled} className={btnOutline}>Sign out other devices</button>
    </form>
  );
}

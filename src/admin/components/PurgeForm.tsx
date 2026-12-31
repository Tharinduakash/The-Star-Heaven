"use client";

import { useActionState } from "react";
import { purgeBookingsAction, type FormState } from "@/app/admin/actions";
import { btnDanger, inputClass, labelClass } from "./styles";

export function PurgeForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(purgeBookingsAction, {});
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm("Permanently delete old completed and cancelled bookings? This can't be undone.")) e.preventDefault();
      }}
      className="mt-4 flex flex-wrap items-end gap-3"
    >
      <div>
        <label htmlFor="days" className={labelClass}>Older than (days)</label>
        <input id="days" name="days" type="number" min={30} max={3650} defaultValue={180} className={`${inputClass} w-32`} />
      </div>
      <button type="submit" disabled={pending} className={btnDanger}>{pending ? "Deleting…" : "Delete old bookings"}</button>
      {state.message && <p className="w-full text-xs text-gold-light">{state.message}</p>}
      {state.error && <p className="w-full text-xs text-orchid">{state.error}</p>}
    </form>
  );
}

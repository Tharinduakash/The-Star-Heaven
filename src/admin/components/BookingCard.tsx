"use client";

import { useActionState, useState } from "react";
import { deleteBookingAction, updateBookingAction, type FormState } from "@/app/admin/actions";
import { formatDateLong, formatTime } from "@/lib/booking";
import { btnDanger, btnGold, cardClass, inputClass, labelClass } from "./styles";

type Booking = {
  id: string;
  reference: string;
  status: "new" | "confirmed" | "completed" | "cancelled";
  date: string;
  time: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
};

const statusStyle: Record<Booking["status"], string> = {
  new: "bg-gold/20 text-gold-light",
  confirmed: "bg-violet/25 text-starlight",
  completed: "bg-starlight/10 text-lilac",
  cancelled: "bg-orchid/15 text-orchid",
};

export function BookingCard({ booking: b, serviceName, stylistName }: { booking: Booking; serviceName: string; stylistName: string }) {
  const [open, setOpen] = useState(b.status === "new");
  const [state, update, saving] = useActionState<FormState, FormData>(updateBookingAction, {});
  const [delState, del, deleting] = useActionState<FormState, FormData>(deleteBookingAction, {});
  const tel = b.phone.replace(/[^\d+]/g, "");
  const wa = b.phone.replace(/\D/g, "").replace(/^0/, "94");

  return (
    <article className={cardClass}>
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full flex-wrap items-center justify-between gap-3 text-left" aria-expanded={open}>
        <span>
          <span className="font-serif text-2xl">{b.name}</span>
          <span className="ml-3 text-xs text-haze">{b.reference}</span>
        </span>
        <span className="flex items-center gap-3 text-sm">
          <span className="text-lilac">
            {b.date} · {formatTime(b.time)}
          </span>
          <span className={`rounded-full px-3 py-1 text-[0.65rem] tracking-wider uppercase ${statusStyle[b.status]}`}>{b.status}</span>
        </span>
      </button>

      {open && (
        <div className="mt-5 grid gap-6 border-t border-starlight/10 pt-5 md:grid-cols-2">
          <dl className="space-y-2 text-sm">
            <Row label="Service">{serviceName}</Row>
            <Row label="Stylist">{stylistName}</Row>
            <Row label="When">
              {formatDateLong(b.date)} at {formatTime(b.time)}
            </Row>
            <Row label="Phone">
              <a href={`tel:${tel}`} className="text-gold hover:underline">{b.phone}</a>
              {" · "}
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">WhatsApp</a>
            </Row>
            {b.email && (
              <Row label="Email">
                <a href={`mailto:${b.email}`} className="text-gold hover:underline">{b.email}</a>
              </Row>
            )}
            {b.notes && <Row label="Client notes"><span className="whitespace-pre-line">{b.notes}</span></Row>}
            <Row label="Received">{new Date(b.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" })}</Row>
          </dl>

          <div className="space-y-5">
            <form action={update} className="space-y-3">
              <input type="hidden" name="id" value={b.id} />
              <div>
                <label className={labelClass} htmlFor={`status-${b.id}`}>Status</label>
                <select id={`status-${b.id}`} name="status" defaultValue={b.status} className={inputClass}>
                  <option value="new">New</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor={`note-${b.id}`}>Private note (only you see this)</label>
                <textarea id={`note-${b.id}`} name="note" defaultValue={b.adminNote} maxLength={1000} rows={3} className={inputClass} />
              </div>
              <div className="flex items-center gap-3">
                <button type="submit" disabled={saving} className={btnGold}>{saving ? "Saving…" : "Save"}</button>
                {state.message && <span className="text-xs text-gold-light">{state.message}</span>}
                {state.error && <span className="text-xs text-orchid">{state.error}</span>}
              </div>
            </form>

            <details className="rounded-xl border border-orchid/20 p-4">
              <summary className="cursor-pointer text-xs text-orchid">Delete this booking permanently</summary>
              <form action={del} className="mt-3 flex flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={b.id} />
                <input name="confirm" placeholder="Type DELETE" aria-label="Type DELETE to confirm" className={`${inputClass} max-w-40`} />
                <button type="submit" disabled={deleting} className={btnDanger}>Delete</button>
                {delState.error && <span className="text-xs text-orchid">{delState.error}</span>}
              </form>
            </details>
          </div>
        </div>
      )}
    </article>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3">
      <dt className="text-xs text-haze">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

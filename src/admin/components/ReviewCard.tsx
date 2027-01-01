"use client";

import { useActionState } from "react";
import { reviewAction, type FormState } from "@/app/admin/actions";
import { Stars } from "@/components/ui";
import { btnDanger, btnGold, btnOutline, cardClass, inputClass } from "./styles";

type Review = {
  id: string;
  status: "pending" | "approved" | "hidden";
  name: string;
  service: string;
  rating: number;
  quote: string;
  createdAt: string;
  photos: { id: string; kind: "before" | "after" }[];
};

export function ReviewCard({ review: r }: { review: Review }) {
  const [state, act, busy] = useActionState<FormState, FormData>(reviewAction, {});

  return (
    <article className={cardClass}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl">{r.name}</h2>
          <p className="mt-1 text-xs text-haze">
            {r.service || "No service chosen"} · {new Date(r.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" })}
          </p>
        </div>
        <Stars rating={r.rating} />
      </div>
      <p className="mt-4 text-sm leading-relaxed break-words whitespace-pre-line text-lilac">{r.quote}</p>

      {r.photos.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-3">
          {r.photos.map((p) => (
            <li key={p.id}>
              <a href={`/api/admin/review-photo/${p.id}`} target="_blank" rel="noopener" className="block">
                {/* eslint-disable-next-line @next/next/no-img-element -- private photo, must not go through the public image route */}
                <img src={`/api/admin/review-photo/${p.id}`} alt={p.kind === "before" ? "Before" : "Final look"} loading="lazy" className="h-44 w-36 rounded-lg object-cover ring-1 ring-starlight/15" />
                <span className="mt-1.5 block text-xs text-haze">{p.kind === "before" ? "Before" : "Final look"}</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <form action={act} className="mt-5 flex flex-wrap items-center gap-3 border-t border-starlight/10 pt-5">
        <input type="hidden" name="id" value={r.id} />
        {r.status !== "approved" && (
          <button type="submit" name="action" value="approve" disabled={busy} className={btnGold}>
            {busy ? "Working..." : "Approve and publish"}
          </button>
        )}
        {r.status !== "hidden" && (
          <button type="submit" name="action" value="hide" disabled={busy} className={btnOutline}>
            {r.status === "approved" ? "Take off the website" : "Don't publish"}
          </button>
        )}
        {state.error && <span role="alert" className="text-xs text-orchid">{state.error}</span>}
      </form>

      <details className="mt-4 text-xs">
        <summary className="cursor-pointer text-orchid">Delete this review and its photos permanently</summary>
        <form action={act} className="mt-3 flex flex-wrap items-center gap-2">
          <input type="hidden" name="id" value={r.id} />
          <input name="confirm" placeholder="Type DELETE" aria-label="Type DELETE to confirm" autoComplete="off" className={`${inputClass} max-w-40`} />
          <button type="submit" name="action" value="delete" disabled={busy} className={btnDanger}>Delete</button>
        </form>
      </details>
    </article>
  );
}

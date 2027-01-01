"use client";

import { Download } from "lucide-react";
import { useActionState, useState } from "react";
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

/** File name such as "nadeesha-final-look-2.jpg". Letters of any language are kept. */
function photoName(r: Review, index: number) {
  const { kind } = r.photos[index];
  const client = r.name.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "client";
  const nth = r.photos.slice(0, index + 1).filter((p) => p.kind === kind).length;
  return `${client}-${kind === "before" ? "before" : `final-look-${nth}`}.jpg`;
}

/** Fetches the photo first, so an error can be shown instead of being saved as a file. */
async function savePhoto(r: Review, index: number) {
  const url = `/api/admin/review-photo/${r.photos[index].id}?download`;
  let res = await fetch(url).catch(() => null);
  if (!res || res.status >= 500) res = await fetch(url).catch(() => null); // one retry for a dropped connection
  if (res?.status === 401) throw new Error("You have been signed out. Please sign in again.");
  if (!res?.ok) throw new Error("The photo could not be downloaded. Please try again.");
  const href = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement("a"), { href, download: photoName(r, index) });
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 30_000);
  await new Promise((done) => setTimeout(done, 300)); // browsers drop downloads that start at the same moment
}

export function ReviewCard({ review: r }: { review: Review }) {
  const [state, act, busy] = useActionState<FormState, FormData>(reviewAction, {});
  const [saving, setSaving] = useState<number | "all" | null>(null);
  const [saveError, setSaveError] = useState("");

  const download = async (which: number | "all") => {
    setSaving(which);
    setSaveError("");
    try {
      for (const i of which === "all" ? r.photos.keys() : [which]) await savePhoto(r, i);
    } catch (err) {
      setSaveError((err as Error).message);
    }
    setSaving(null);
  };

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
          {r.photos.map((p, i) => (
            <li key={p.id}>
              <a href={`/api/admin/review-photo/${p.id}`} target="_blank" rel="noopener" className="block">
                {/* eslint-disable-next-line @next/next/no-img-element -- private photo, must not go through the public image route */}
                <img src={`/api/admin/review-photo/${p.id}`} alt={p.kind === "before" ? "Before" : "Final look"} loading="lazy" className="h-44 w-36 rounded-lg object-cover ring-1 ring-starlight/15" />
                <span className="mt-1.5 block text-xs text-haze">{p.kind === "before" ? "Before" : "Final look"}</span>
              </a>
              <button
                type="button"
                onClick={() => download(i)}
                disabled={saving !== null}
                aria-label={`Download ${p.kind === "before" ? "before" : "final look"} photo of ${r.name}`}
                className="mt-2 flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-starlight/15 text-xs text-lilac transition hover:border-gold hover:text-gold disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" aria-hidden /> {saving === i ? "Saving..." : "Download"}
              </button>
            </li>
          ))}
        </ul>
      )}
      {r.photos.length > 1 && (
        <button type="button" onClick={() => download("all")} disabled={saving !== null} className={`${btnOutline} mt-4`}>
          <Download className="h-4 w-4" aria-hidden /> {saving === "all" ? "Saving..." : `Download all ${r.photos.length} photos`}
        </button>
      )}
      {saveError && <p role="alert" className="mt-3 text-xs text-orchid">{saveError}</p>}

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

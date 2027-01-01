"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { reviewLimits } from "@/lib/reviews";
import { useContent } from "./ContentContext";
import { Button, cn } from "./ui";

type Kind = "before" | "after";
type Photo = { blob: Blob; preview: string };

/**
 * Shrinks a phone photo in the browser before upload. Full-size photos are
 * often 5-10 MB, which would be slow on mobile data and over the server limit.
 */
async function shrinkPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    for (const [side, quality] of [[1600, 0.86], [1400, 0.75], [1100, 0.7]] as const) {
      const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
      if (blob && blob.size <= reviewLimits.photoBytes) return blob;
    }
  } finally {
    bitmap.close();
  }
  throw new Error("too large");
}

const ratingWords = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
const field = (error: boolean) =>
  cn("w-full rounded-lg border bg-void/60 px-4 text-base text-starlight placeholder:text-haze/60 transition focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25", error ? "border-orchid" : "border-starlight/15");
const label = "mb-2 block text-sm text-lilac";

export function ReviewForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { services } = useContent();
  const uid = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [quote, setQuote] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [photos, setPhotos] = useState<Record<Kind, Photo[]>>({ before: [], after: [] });
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const [state, setState] = useState<"editing" | "reading" | "sending" | "sent">("editing");

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  // Free the previews when the page goes away.
  const live = useRef(photos);
  useEffect(() => {
    live.current = photos;
  }, [photos]);
  useEffect(() => () => [...live.current.before, ...live.current.after].forEach((p) => URL.revokeObjectURL(p.preview)), []);

  const addPhotos = async (kind: Kind, files: File[]) => {
    const room = reviewLimits[kind] - photos[kind].length;
    setError(null);
    setState("reading");
    const added: Photo[] = [];
    let message = files.length > room ? `You can add up to ${reviewLimits[kind]} photo${reviewLimits[kind] === 1 ? "" : "s"} here.` : "";
    for (const f of files.slice(0, room)) {
      try {
        const blob = await shrinkPhoto(f);
        added.push({ blob, preview: URL.createObjectURL(blob) });
      } catch {
        message = `"${f.name}" couldn't be opened. Please choose a JPG or PNG photo.`;
      }
    }
    setPhotos((p) => ({ ...p, [kind]: [...p[kind], ...added] }));
    if (message) setError({ message, field: kind });
    setState("editing");
  };

  const removePhoto = (kind: Kind, i: number) => {
    URL.revokeObjectURL(photos[kind][i].preview);
    setPhotos((p) => ({ ...p, [kind]: p[kind].filter((_, n) => n !== i) }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = (field: string, message: string) => {
      setError({ message, field });
      document.getElementById(`${uid}-${field}`)?.focus();
    };
    if (!rating) return problem("rating", "Please choose a star rating.");
    if (name.trim().length < 2) return problem("name", "Please enter your name.");
    if (quote.trim().length < reviewLimits.minQuote) return problem("quote", `Please write at least ${reviewLimits.minQuote} characters about your visit.`);
    if (!consent) return problem("consent", "Please tick the box so we may publish your review.");

    const data = new FormData();
    data.set("name", name);
    data.set("serviceId", serviceId);
    data.set("rating", String(rating));
    data.set("quote", quote);
    data.set("consent", "yes");
    data.set("website", website);
    for (const kind of ["before", "after"] as const) photos[kind].forEach((p, i) => data.append(kind, p.blob, `${kind}-${i + 1}.jpg`));

    setError(null);
    setState("sending");
    try {
      const res = await fetch("/api/reviews", { method: "POST", body: data, credentials: "same-origin" });
      if (!res.ok) {
        const reply = (await res.json().catch(() => ({}))) as { error?: string; field?: string };
        setState("editing");
        return setError({ message: reply.error ?? "Something went wrong. Please try again.", field: reply.field });
      }
      [...photos.before, ...photos.after].forEach((p) => URL.revokeObjectURL(p.preview));
      setPhotos({ before: [], after: [] });
      setRating(0);
      setQuote("");
      setConsent(false);
      setState("sent");
      body.current?.scrollTo({ top: 0 });
    } catch {
      setState("editing");
      setError({ message: "We couldn't reach the salon. Please check your connection and try again." });
    }
  };

  const close = () => {
    if (state === "sending") return;
    if (state === "sent") setState("editing");
    onClose();
  };
  const busy = state === "sending" || state === "reading";
  const shownRating = hover || rating;

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${uid}-title`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={() => open && close()}
      onClick={(e) => e.target === dialog.current && close()}
      className="m-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-starlight/12 bg-space p-0 text-starlight shadow-2xl shadow-void backdrop:bg-void/85 backdrop:backdrop-blur-sm max-sm:h-dvh max-sm:max-h-none max-sm:max-w-none max-sm:rounded-none max-sm:border-0"
    >
      <div ref={body} className="max-h-[92dvh] overflow-y-auto overscroll-contain p-6 max-sm:h-full max-sm:max-h-none sm:p-10">
        <div className="flex items-start justify-between gap-6">
          <h2 id={`${uid}-title`} className="display text-4xl sm:text-5xl">
            {state === "sent" ? "Thank you" : "Share your experience"}
          </h2>
          <button type="button" onClick={close} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-starlight/20 transition hover:border-gold hover:text-gold" aria-label="Close">
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {state === "sent" ? (
          <div role="status" className="py-10">
            <p className="max-w-md text-lg leading-relaxed text-lilac">Your review has been sent to the salon. It will appear on this page once it has been approved.</p>
            <Button className="mt-8" onClick={close}>Back to the page</Button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-8 space-y-7">
            <fieldset>
              <legend className={label}>Your rating</legend>
              <div className="flex items-center gap-4">
                <div className="flex" onMouseLeave={() => setHover(0)}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <label key={n} onMouseEnter={() => setHover(n)} className="cursor-pointer rounded p-1.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold">
                      <input id={n === 1 ? `${uid}-rating` : undefined} type="radio" name={`${uid}-rating`} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
                      <span className="sr-only">{`${n} star${n === 1 ? "" : "s"}, ${ratingWords[n]}`}</span>
                      <svg viewBox="0 0 20 20" className={cn("h-8 w-8 transition-colors", n <= shownRating ? "fill-gold" : "fill-starlight/15")} aria-hidden>
                        <path d="M10 1.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6L10 15l-5.4 3 1.2-6L1.3 7.8l6.1-.7z" />
                      </svg>
                    </label>
                  ))}
                </div>
                <span className="text-sm text-gold-light" aria-hidden>{ratingWords[shownRating]}</span>
              </div>
            </fieldset>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className={label} htmlFor={`${uid}-name`}>Your name</label>
                <input id={`${uid}-name`} value={name} onChange={(e) => setName(e.target.value)} maxLength={reviewLimits.name} autoComplete="given-name" placeholder="Shown with your review" aria-invalid={error?.field === "name"} className={cn(field(error?.field === "name"), "h-12")} />
              </div>
              <div>
                <label className={label} htmlFor={`${uid}-service`}>Service <span className="text-haze">(optional)</span></label>
                <select id={`${uid}-service`} value={serviceId} onChange={(e) => setServiceId(e.target.value)} className={cn(field(error?.field === "serviceId"), "h-12")}>
                  <option value="">Choose a service</option>
                  {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className={label} htmlFor={`${uid}-quote`}>Your experience</label>
              <textarea id={`${uid}-quote`} value={quote} onChange={(e) => setQuote(e.target.value)} rows={5} maxLength={reviewLimits.maxQuote} placeholder="How was your visit, and how do you feel about your hair?" aria-invalid={error?.field === "quote"} className={cn(field(error?.field === "quote"), "resize-y py-3 leading-relaxed")} />
              <p className="mt-1 text-right text-xs text-haze">{quote.length} / {reviewLimits.maxQuote}</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-[1fr_2fr]">
              <PhotoPicker title="Your hair before" kind="before" photos={photos.before} busy={busy} onAdd={addPhotos} onRemove={removePhoto} />
              <PhotoPicker title="Your final look" kind="after" photos={photos.after} busy={busy} onAdd={addPhotos} onRemove={removePhoto} />
            </div>

            {/* Hidden from people; only automated spam fills this in. */}
            <div className="absolute -left-[9999px]" aria-hidden>
              <label>Website <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
            </div>

            <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-lilac">
              <input id={`${uid}-consent`} type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4.5 w-4.5 shrink-0 accent-gold" />
              <span>The salon may show my name, review and photos on this website. The photos are of me, or I have permission to share them. I can ask for them to be removed at any time.</span>
            </label>

            <div className="border-t border-starlight/10 pt-6">
              <p role="alert" className={cn("text-sm text-orchid", error && "mb-4")}>{error?.message}</p>
              <Button type="submit" size="lg" disabled={busy} className="w-full sm:w-auto">
                {state === "sending" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending</> : "Send review"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}

function PhotoPicker({ title, kind, photos, busy, onAdd, onRemove }: { title: string; kind: Kind; photos: Photo[]; busy: boolean; onAdd: (k: Kind, f: File[]) => void; onRemove: (k: Kind, i: number) => void }) {
  const max = reviewLimits[kind];
  return (
    <div role="group" aria-label={title}>
      <p className={label}>{title} <span className="text-haze">({max === 1 ? "optional" : `up to ${max}, optional`})</span></p>
      <div className={cn("grid gap-3", max > 1 && "grid-cols-3")}>
        {photos.map((p, i) => (
          <div key={p.preview} className="relative aspect-[4/5] overflow-hidden rounded-lg ring-1 ring-starlight/15 max-sm:max-h-56">
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a file that isn't uploaded yet */}
            <img src={p.preview} alt={`${title}, photo ${i + 1}`} className="h-full w-full object-cover" />
            <button type="button" onClick={() => onRemove(kind, i)} disabled={busy} className="absolute top-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-void/80 text-starlight transition hover:text-gold" aria-label={`Remove photo ${i + 1}`}>
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
        {photos.length < max && (
          <label className={cn("flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-starlight/25 text-center text-xs text-haze transition hover:border-gold hover:text-gold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold max-sm:max-h-56", max === 1 && "max-sm:aspect-[3/1]", busy && "pointer-events-none opacity-50")}>
            <ImagePlus className="h-5 w-5" strokeWidth={1.5} />
            Add photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple={max > 1}
              disabled={busy}
              className="sr-only"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = ""; // lets the same photo be chosen again after removing it
                if (files.length) onAdd(kind, files);
              }}
            />
          </label>
        )}
      </div>
    </div>
  );
}

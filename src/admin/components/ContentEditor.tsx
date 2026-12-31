"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { saveContentAction } from "@/app/admin/actions";
import { dayNames } from "@/config/site";
import type { ContentKey } from "@/content/schema";
import { editorSection, type Field } from "../editor-config";
import { btnGold, btnOutline, helpClass, inputClass, labelClass } from "./styles";

type Json = Record<string, unknown>;
type Ctx = {
  issues: Record<string, string>;
  services: { value: string; label: string }[];
  categories: { value: string; label: string }[];
};

/* ───────────── editor ───────────── */

export function ContentEditor({
  sectionKey,
  initial,
  updatedAt,
  isDefault,
  services,
}: {
  sectionKey: ContentKey;
  initial: unknown;
  updatedAt: string | null;
  isDefault: boolean;
  services: { value: string; label: string }[];
}) {
  const section = editorSection(sectionKey)!;
  const wrap = (v: unknown): Json => (section.isList ? { items: v } : (v as Json));
  const [value, setValue] = useState<Json>(() => wrap(initial));
  const [dirty, setDirty] = useState(false);
  const [issues, setIssues] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [lastSaved, setLastSaved] = useState(updatedAt);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const categories = useMemo(() => {
    const cats = (value.categories as { id: string; label: string }[] | undefined) ?? [];
    return cats.map((c) => ({ value: c.id, label: c.label || c.id }));
  }, [value.categories]);

  const update = (next: Json) => {
    setValue(next);
    setDirty(true);
    setMessage(null);
  };

  const save = () =>
    startTransition(async () => {
      const payload = section.isList ? value.items : value;
      let res;
      try {
        res = await saveContentAction(sectionKey, payload);
      } catch {
        setMessage({ kind: "error", text: "Couldn't save — check your connection, or sign in again." });
        return;
      }
      if (res.ok) {
        setIssues({});
        setDirty(false);
        setLastSaved(res.savedAt);
        setMessage({ kind: "ok", text: "Saved. The website is updated." });
      } else {
        const map: Record<string, string> = {};
        for (const i of res.issues ?? []) map[section.isList ? `items.${i.path}` : i.path] = i.message;
        setIssues(map);
        setMessage({ kind: "error", text: res.error });
      }
    });

  const ctx: Ctx = { issues, services, categories };

  return (
    <div className="mt-8">
      <div className="space-y-6">
        <Fields fields={section.fields} value={value} onChange={update} path="" ctx={ctx} />
      </div>

      <div className="sticky bottom-0 z-10 -mx-5 mt-10 flex flex-wrap items-center gap-4 border-t border-starlight/10 bg-space/90 px-5 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        <button type="button" onClick={save} disabled={pending || !dirty} className={btnGold}>
          {pending ? "Saving…" : "Save changes"}
        </button>
        <p className="text-xs text-haze" aria-live="polite">
          {message ? (
            <span className={message.kind === "ok" ? "text-gold-light" : "text-orchid"}>{message.text}</span>
          ) : dirty ? (
            "You have unsaved changes."
          ) : lastSaved ? (
            `Last saved ${new Date(lastSaved).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}`
          ) : isDefault ? (
            "Showing the starter content. Save to make it yours."
          ) : null}
        </p>
      </div>
      {Object.keys(issues).length > 0 && (
        <ul className="mt-4 space-y-1 rounded-xl border border-orchid/30 bg-orchid/5 p-4 text-xs text-orchid">
          {Object.entries(issues).map(([p, m]) => (
            <li key={p}>
              <span className="text-haze">{p || "section"}:</span> {m}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ───────────── generic field renderer ───────────── */

const join = (path: string, key: string | number) => (path ? `${path}.${key}` : String(key));

function Fields({ fields, value, onChange, path, ctx }: { fields: Field[]; value: Json; onChange: (v: Json) => void; path: string; ctx: Ctx }) {
  return (
    <>
      {fields.map((f) => (
        <FieldInput key={f.key} field={f} value={value?.[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} path={join(path, f.key)} ctx={ctx} />
      ))}
    </>
  );
}

function Issue({ ctx, path }: { ctx: Ctx; path: string }) {
  const msg = ctx.issues[path];
  return msg ? <p className="mt-1 text-xs text-orchid">{msg}</p> : null;
}

function FieldInput({ field: f, value, onChange, path, ctx }: { field: Field; value: unknown; onChange: (v: unknown) => void; path: string; ctx: Ctx }) {
  const id = `f-${path}`;
  const help = "help" in f && f.help ? <p className={helpClass}>{f.help}</p> : null;
  const bad = ctx.issues[path] ? " border-orchid/60" : "";

  switch (f.type) {
    case "text":
    case "time":
      return (
        <div>
          <label htmlFor={id} className={labelClass}>{f.label}</label>
          <input
            id={id}
            type={f.type === "time" ? "time" : "text"}
            value={String(value ?? "")}
            placeholder={f.placeholder}
            onChange={(e) => onChange(e.target.value)}
            className={inputClass + bad}
          />
          {help}
          <Issue ctx={ctx} path={path} />
        </div>
      );
    case "textarea":
      return (
        <div>
          <label htmlFor={id} className={labelClass}>{f.label}</label>
          <textarea id={id} rows={f.rows ?? 3} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className={inputClass + bad} />
          {help}
          <Issue ctx={ctx} path={path} />
        </div>
      );
    case "number":
      return (
        <div>
          <label htmlFor={id} className={labelClass}>{f.label}</label>
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={f.min}
            max={f.max}
            value={Number.isFinite(value as number) ? String(value) : ""}
            onChange={(e) => onChange(e.target.value === "" ? 0 : Math.trunc(Number(e.target.value)))}
            className={`${inputClass} max-w-48${bad}`}
          />
          {help}
          <Issue ctx={ctx} path={path} />
        </div>
      );
    case "toggle":
      return (
        <div>
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-[var(--color-gold)]" />
            {f.label}
          </label>
          {help}
        </div>
      );
    case "select": {
      const options = f.options === "services" ? ctx.services : f.options === "galleryCategories" ? ctx.categories : f.options;
      const v = String(value ?? "");
      return (
        <div>
          <label htmlFor={id} className={labelClass}>{f.label}</label>
          <select id={id} value={v} onChange={(e) => onChange(e.target.value)} className={inputClass + bad}>
            {!options.some((o) => o.value === v) && <option value={v}>{v ? `${v} (missing)` : "Choose…"}</option>}
            {options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          {help}
          <Issue ctx={ctx} path={path} />
        </div>
      );
    }
    case "image":
      return (
        <div>
          <span className={labelClass}>{f.label}</span>
          <ImageInput value={String(value ?? "")} onChange={onChange} id={id} invalid={Boolean(ctx.issues[path])} />
          {help}
          <Issue ctx={ctx} path={path} />
        </div>
      );
    case "strings":
      return <StringList field={f} value={(value as string[]) ?? []} onChange={onChange} path={path} ctx={ctx} />;
    case "group":
      return (
        <fieldset className="rounded-2xl border border-starlight/10 bg-cosmos/40 p-5">
          <legend className="px-2 font-serif text-xl">{f.label}</legend>
          {help}
          <div className="mt-2 space-y-5">
            <Fields fields={f.fields} value={(value as Json) ?? {}} onChange={onChange} path={path} ctx={ctx} />
          </div>
        </fieldset>
      );
    case "list":
      return <ListField field={f} value={(value as Json[]) ?? []} onChange={onChange} path={path} ctx={ctx} />;
    case "hours":
      return <HoursField label={f.label} help={f.help} value={(value as Json[]) ?? []} onChange={onChange} path={path} ctx={ctx} />;
  }
}

/* ───────────── lists ───────────── */

function move<T>(arr: T[], from: number, to: number) {
  const next = [...arr];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function ListField({ field: f, value, onChange, path, ctx }: { field: Extract<Field, { type: "list" }>; value: Json[]; onChange: (v: unknown) => void; path: string; ctx: Ctx }) {
  const [open, setOpen] = useState<number | null>(null);
  const full = f.max !== undefined && value.length >= f.max;
  const hasIssue = (i: number) => Object.keys(ctx.issues).some((p) => p.startsWith(`${path}.${i}.`) || p === `${path}.${i}`);

  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-serif text-xl">
          {f.label} <span className="text-sm text-haze">({value.length}{f.max ? ` / ${f.max}` : ""})</span>
        </h3>
        <button
          type="button"
          disabled={full}
          onClick={() => {
            onChange([...value, f.newItem()]);
            setOpen(value.length);
          }}
          className={btnOutline}
        >
          + Add
        </button>
      </div>
      <Issue ctx={ctx} path={path} />
      <ul className="mt-3 space-y-2">
        {value.map((item, i) => {
          const isOpen = open === i || hasIssue(i);
          return (
            <li key={i} className={`rounded-2xl border ${hasIssue(i) ? "border-orchid/50" : "border-starlight/10"} bg-cosmos/40`}>
              <div className="flex items-center gap-2 px-4 py-3">
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-expanded={isOpen}>
                  <span className="text-xs text-haze">{String(i + 1).padStart(2, "0")}</span>
                  <span className="truncate text-sm">{String(item?.[f.titleKey] ?? "") || "Untitled"}</span>
                </button>
                <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => { onChange(move(value, i, i - 1)); setOpen(null); }} className="rounded-full px-2 py-1 text-xs text-lilac hover:text-gold disabled:opacity-25">↑</button>
                <button type="button" aria-label="Move down" disabled={i === value.length - 1} onClick={() => { onChange(move(value, i, i + 1)); setOpen(null); }} className="rounded-full px-2 py-1 text-xs text-lilac hover:text-gold disabled:opacity-25">↓</button>
                <button
                  type="button"
                  aria-label="Remove"
                  onClick={() => {
                    if (confirm(`Remove “${String(item?.[f.titleKey] ?? "this item")}”?`)) {
                      onChange(value.filter((_, j) => j !== i));
                      setOpen(null);
                    }
                  }}
                  className="rounded-full px-2 py-1 text-xs text-orchid hover:bg-orchid/10"
                >
                  Remove
                </button>
              </div>
              {isOpen && (
                <div className="space-y-5 border-t border-starlight/10 p-4 sm:p-5">
                  <Fields fields={f.fields} value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} path={join(path, i)} ctx={ctx} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function StringList({ field: f, value, onChange, path, ctx }: { field: Extract<Field, { type: "strings" }>; value: string[]; onChange: (v: unknown) => void; path: string; ctx: Ctx }) {
  const full = f.max !== undefined && value.length >= f.max;
  return (
    <div>
      <span className={labelClass}>{f.label}</span>
      {f.help && <p className={helpClass}>{f.help}</p>}
      <ul className="space-y-2">
        {value.map((v, i) => (
          <li key={i} className="flex items-start gap-2">
            <div className="flex-1">
              {f.image ? (
                <ImageInput value={v} onChange={(nv) => onChange(value.map((x, j) => (j === i ? nv : x)))} id={`f-${path}-${i}`} invalid={Boolean(ctx.issues[`${path}.${i}`])} />
              ) : (
                <input
                  aria-label={`${f.itemLabel ?? "Item"} ${i + 1}`}
                  value={v}
                  onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))}
                  className={inputClass}
                />
              )}
              <Issue ctx={ctx} path={`${path}.${i}`} />
            </div>
            <button type="button" aria-label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))} className="mt-2 px-2 text-xs text-orchid">✕</button>
          </li>
        ))}
      </ul>
      <button type="button" disabled={full} onClick={() => onChange([...value, ""])} className={`${btnOutline} mt-2`}>
        + Add {f.itemLabel?.toLowerCase() ?? "item"}
      </button>
    </div>
  );
}

/* ───────────── opening hours ───────────── */

function HoursField({ label, help, value, onChange, path, ctx }: { label: string; help?: string; value: Json[]; onChange: (v: unknown) => void; path: string; ctx: Ctx }) {
  const set = (i: number, patch: Json) => onChange(value.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  return (
    <fieldset className="rounded-2xl border border-starlight/10 bg-cosmos/40 p-5">
      <legend className="px-2 font-serif text-xl">{label}</legend>
      {help && <p className={helpClass}>{help}</p>}
      <div className="mt-3 space-y-2">
        {[1, 2, 3, 4, 5, 6, 0].map((i) => {
          const d = value[i] ?? { closed: true, open: "09:00", close: "18:00" };
          return (
            <div key={i} className="grid grid-cols-[6.5rem_auto_1fr] items-center gap-3 text-sm sm:grid-cols-[7rem_6rem_1fr]">
              <span>{dayNames[i]}</span>
              <label className="flex items-center gap-2 text-xs text-lilac">
                <input type="checkbox" checked={!d.closed} onChange={(e) => set(i, { closed: !e.target.checked })} className="h-4 w-4 accent-[var(--color-gold)]" />
                Open
              </label>
              {d.closed ? (
                <span className="text-xs text-haze italic">Closed</span>
              ) : (
                <span className="flex items-center gap-2">
                  <input type="time" aria-label={`${dayNames[i]} opens`} value={String(d.open)} onChange={(e) => set(i, { open: e.target.value })} className={`${inputClass} max-w-32 py-1.5`} />
                  –
                  <input type="time" aria-label={`${dayNames[i]} closes`} value={String(d.close)} onChange={(e) => set(i, { close: e.target.value })} className={`${inputClass} max-w-32 py-1.5`} />
                </span>
              )}
              <span className="col-span-3">
                <Issue ctx={ctx} path={`${path}.${i}.close`} />
              </span>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ───────────── image upload ───────────── */

function ImageInput({ value, onChange, id, invalid }: { value: string; onChange: (v: string) => void; id: string; invalid: boolean }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file: File) => {
    setError("");
    if (file.size > 5 * 1024 * 1024) return setError("Images must be 5 MB or smaller.");
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body, credentials: "same-origin" });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Upload failed.");
      onChange(data.url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-starlight/10 bg-void/60">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-[0.65rem] text-haze">No image</span>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Upload, or paste an https:// image link"
          className={inputClass + (invalid ? " border-orchid/60" : "")}
        />
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={btnOutline}>
            {busy ? "Uploading…" : "Upload image"}
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className="text-xs text-haze hover:text-orchid">
              Clear
            </button>
          )}
          <span className="text-[0.65rem] text-haze">JPG, PNG, WebP, AVIF · max 5 MB</span>
        </div>
        {error && <p className="text-xs text-orchid">{error}</p>}
      </div>
    </div>
  );
}

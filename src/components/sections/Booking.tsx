"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Info, Loader2, MessageCircle, Scissors, User } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useContent } from "../ContentContext";
import {
  ANY_STYLIST,
  bookingMessage,
  formatDateLong,
  formatTime,
  fromISODate,
  getTimeSlots,
  groupSlots,
  isClosed,
  submitBookingRequest,
  toISODate,
  validateDetails,
  whatsappLink,
  type BookingRequest,
  type BookingResult,
  type DetailErrors,
} from "@/lib/booking";
import { useBooking } from "../BookingContext";
import { useNow } from "../useNow";
import { Button, Reveal, Title, cn, luxeEase, useMoney } from "../ui";

const steps = [
  { id: 1, label: "Service" },
  { id: 2, label: "Stylist" },
  { id: 3, label: "Date & Time" },
  { id: 4, label: "Your Details" },
  { id: 5, label: "Review" },
] as const;

const STYLIST_STEP = 2;
/** With one person at the salon there is nobody to choose between, so the stylist step is skipped. */
const visibleSteps = (solo: boolean) => steps.filter((s) => !(solo && s.id === STYLIST_STEP));

const empty: BookingRequest = { serviceId: "", stylistId: ANY_STYLIST, date: "", time: "", name: "", phone: "", email: "", notes: "" };

export function Booking() {
  const { hero, services, stylists, settings: site, sections } = useContent();
  const money = useMoney();
  const { preselect } = useBooking();
  const now = useNow();
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState(1);
  const [entered, setForm] = useState<BookingRequest>(empty);
  const [errors, setErrors] = useState<DetailErrors>({});
  const [stepError, setStepError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<BookingResult | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const solo = stylists.length === 1;
  const shownSteps = visibleSteps(solo);
  const form = solo ? { ...entered, stylistId: stylists[0].id } : entered;
  const service = services.find((s) => s.id === form.serviceId);
  const stylist = stylists.find((s) => s.id === form.stylistId);
  const update = (patch: Partial<BookingRequest>) => setForm((f) => ({ ...f, ...patch }));

  // Apply selections coming from "Book" buttons elsewhere on the page.
  const [seenNonce, setSeenNonce] = useState(0);
  if (preselect.nonce !== seenNonce) {
    setSeenNonce(preselect.nonce);
    if (preselect.nonce > 0) {
      setResult(null);
      setStepError("");
      setForm((f) => ({
        ...f,
        serviceId: preselect.serviceId ?? f.serviceId,
        stylistId: preselect.stylistId ?? f.stylistId,
        notes: preselect.note && !f.notes.includes(preselect.note) ? [f.notes, preselect.note].filter(Boolean).join("\n") : f.notes,
      }));
      setDir(1);
      setStep(preselect.serviceId ? shownSteps[1].id : 1);
    }
  }

  // Time slots depend on the date and the service length.
  const slots = useMemo(
    () => (form.date && now ? getTimeSlots(site, form.date, service?.minutes ?? 60, now) : []),
    [site, form.date, service?.minutes, now],
  );
  // Drop a chosen time that no longer fits (e.g. a longer service was picked).
  if (form.time && form.date && now && !slots.includes(form.time)) {
    setForm((f) => ({ ...f, time: "" }));
  }

  const goTo = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
    setStepError("");
    // keep the form in view on small screens
    const top = topRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const neighbour = (d: 1 | -1) => shownSteps[shownSteps.findIndex((s) => s.id === step) + d].id;

  const next = () => {
    if (step === 1 && !form.serviceId) return setStepError("Please choose a service to continue.");
    if (step === 3 && !form.date) return setStepError("Please choose a date.");
    if (step === 3 && !form.time) return setStepError("Please choose a time.");
    if (step === 4) {
      const e = validateDetails(form);
      setErrors(e);
      if (Object.keys(e).length) return setStepError("Please check the highlighted fields.");
    }
    goTo(neighbour(1));
  };

  const confirm = async () => {
    setSubmitting(true);
    setSubmitError("");
    try {
      setResult(await submitBookingRequest(form));
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Something went wrong. Please try WhatsApp instead.");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setForm(empty);
    setErrors({});
    setResult(null);
    setStep(1);
  };

  const canVisit = (n: number) =>
    n === 1 || (n <= 2 && !!form.serviceId) || (n <= 3 && !!form.serviceId) || (n <= 4 && !!form.serviceId && !!form.time) || (n === 5 && !!form.serviceId && !!form.time && !Object.keys(validateDetails(form)).length);

  return (
    <section id="booking" className="relative overflow-hidden bg-gradient-to-b from-transparent via-cosmos/50 to-transparent py-14 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Title eyebrow={sections.booking.eyebrow} h={sections.booking} intro={sections.booking.intro} />
          </div>
          <Reveal move="right" delay={0.2} className="min-w-0 lg:col-span-5 lg:justify-self-end">
            <p className="flex max-w-sm items-start gap-3 rounded-2xl border border-gold/40 bg-space/70 p-4 text-xs leading-relaxed text-lilac">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>
                <strong className="font-medium text-starlight">Request-based booking.</strong> Times shown are within opening
                hours; the salon confirms real availability by message. No payment is taken online.
              </span>
            </p>
          </Reveal>
        </div>

        <div ref={topRef} className="mt-14 grid scroll-mt-24 gap-6 lg:mt-16 lg:grid-cols-12 lg:gap-8">
          {/* Wizard */}
          <Reveal move="flip" className="overflow-hidden rounded-[2rem] border border-starlight/10 bg-space/80 shadow-[0_30px_90px_-40px_rgb(127_98_255/0.6)] backdrop-blur-xl lg:col-span-8">
            {result ? (
              <Confirmation result={result} form={form} onReset={reset} />
            ) : (
              <>
                {/* Stepper */}
                <ol className="no-scrollbar flex overflow-x-auto border-b border-starlight/10 px-4 sm:px-8">
                  {shownSteps.map((s, i) => {
                    const done = s.id < step;
                    const current = s.id === step;
                    return (
                      <li key={s.id} className="shrink-0">
                        <button
                          type="button"
                          disabled={!canVisit(s.id) && !done}
                          onClick={() => goTo(s.id)}
                          aria-current={current ? "step" : undefined}
                          className={cn(
                            "relative flex items-center gap-2.5 px-3 py-5 text-[0.64rem] font-medium tracking-[0.16em] uppercase transition-colors sm:px-4",
                            current ? "text-starlight" : done ? "text-lilac hover:text-starlight" : "text-haze/60",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-6 w-6 items-center justify-center rounded-full text-[0.6rem] transition-colors",
                              current ? "bg-gold text-void" : done ? "bg-gold/25 text-gold-light" : "border border-starlight/15",
                            )}
                          >
                            {done ? <Check className="h-3 w-3" strokeWidth={3} /> : i + 1}
                          </span>
                          <span className={cn(!current && "max-sm:hidden")}>{s.label}</span>
                          {current && <motion.span layoutId="step-bar" className="absolute inset-x-3 bottom-0 h-0.5 bg-gold" />}
                        </button>
                      </li>
                    );
                  })}
                </ol>

                <div className="relative min-h-[30rem] p-5 sm:p-8 lg:p-10">
                  <AnimatePresence mode="wait" custom={dir} initial={false}>
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: dir * 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: dir * -30 }}
                      transition={{ duration: 0.45, ease: luxeEase }}
                    >
                      {step === 1 && <StepService value={form.serviceId} onChange={(id) => { update({ serviceId: id }); setStepError(""); }} />}
                      {step === 2 && <StepStylist value={form.stylistId} onChange={(id) => update({ stylistId: id })} />}
                      {step === 3 && (
                        <StepDateTime
                          now={now}
                          date={form.date}
                          time={form.time}
                          slots={slots}
                          duration={service?.duration}
                          onDate={(d) => { update({ date: d, time: "" }); setStepError(""); }}
                          onTime={(t) => { update({ time: t }); setStepError(""); }}
                        />
                      )}
                      {step === 4 && <StepDetails form={form} errors={errors} onChange={(p) => { update(p); setErrors((e) => { const n = { ...e }; Object.keys(p).forEach((k) => delete n[k as keyof DetailErrors]); return n; }); }} onBlur={() => setErrors(validateDetailsPartial(form, errors))} />}
                      {step === 5 && <StepReview form={form} onEdit={goTo} />}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Footer nav */}
                <div className="flex flex-col gap-4 border-t border-starlight/10 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
                  <p role="alert" className="min-h-5 text-sm text-orchid">
                    {stepError || submitError}
                  </p>
                  <div className="flex gap-3">
                    {step > 1 && (
                      <Button variant="outline" onClick={() => goTo(neighbour(-1))} aria-label="Previous step">
                        <ArrowLeft className="h-4 w-4" /> <span className="max-[380px]:hidden">Back</span>
                      </Button>
                    )}
                    {step < 5 ? (
                      <Button onClick={next} className="flex-1 sm:flex-none">
                        Continue <ArrowRight className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button onClick={confirm} disabled={submitting} className="flex-1 sm:flex-none">
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" /> Preparing…
                          </>
                        ) : (
                          <>
                            Confirm Request <Check className="h-4 w-4" />
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </>
            )}
          </Reveal>

          {/* Live summary */}
          <aside className="lg:col-span-4">
            <Reveal move="doorRight" delay={0.1} className="sticky top-24 overflow-hidden rounded-[2rem] border border-gold/20 bg-void text-starlight">
              <div className="relative h-40 overflow-hidden">
                <AnimatePresence mode="popLayout">
                  <motion.div
                    key={service?.id ?? "none"}
                    className="absolute inset-0"
                    initial={{ opacity: 0, scale: 1.08 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: luxeEase }}
                  >
                    <Image
                      src={service?.image || hero.image}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 100vw, 30vw"
                      className="object-cover opacity-70"
                    />
                  </motion.div>
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-void to-transparent" />
                <p className="eyebrow absolute bottom-4 left-6 text-gold-light">Your Appointment</p>
              </div>
              <dl className="space-y-5 p-6 pt-2 text-sm">
                <SummaryRow icon={<Scissors className="h-4 w-4" />} label="Service" value={service?.name} extra={service && `${service.duration} · from ${money(service.price)}`} />
                <SummaryRow icon={<User className="h-4 w-4" />} label="Stylist" value={stylist ? stylist.role : "Any available stylist"} />
                <SummaryRow icon={<CalendarDays className="h-4 w-4" />} label="Date" value={form.date ? formatDateLong(form.date) : undefined} />
                <SummaryRow icon={<Clock className="h-4 w-4" />} label="Time" value={form.time ? formatTime(form.time) : undefined} />
              </dl>
              <div className="border-t border-starlight/10 p-6 text-xs leading-relaxed text-starlight/60">
                Prefer to chat?{" "}
                <a href={whatsappLink(site, `Hello ${site.brand.name}! I'd like to book an appointment.`)} target="_blank" rel="noopener noreferrer" className="text-gold-light underline-offset-4 hover:underline">
                  Message us on WhatsApp
                </a>
              </div>
            </Reveal>
          </aside>
        </div>
      </div>
    </section>
  );
}

function validateDetailsPartial(form: BookingRequest, current: DetailErrors): DetailErrors {
  // On blur, only surface errors for fields that have been filled in (or already flagged).
  const all = validateDetails(form);
  const out: DetailErrors = {};
  (Object.keys(all) as (keyof DetailErrors)[]).forEach((k) => {
    if (current[k] || form[k].trim()) out[k] = all[k];
  });
  return out;
}

function SummaryRow({ icon, label, value, extra }: { icon: React.ReactNode; label: string; value?: string; extra?: string | false }) {
  return (
    <div className="flex gap-4">
      <span className="mt-0.5 text-gold-light">{icon}</span>
      <div>
        <dt className="eyebrow text-[0.56rem] text-starlight/50">{label}</dt>
        <dd className={cn("mt-1 font-serif text-xl leading-tight", !value && "text-starlight/35 italic")}>{value ?? "Not selected"}</dd>
        {extra && <dd className="mt-0.5 text-xs text-starlight/55">{extra}</dd>}
      </div>
    </div>
  );
}

function StepTitle({ n, title, hint }: { n: number; title: string; hint?: string }) {
  const solo = useContent().stylists.length === 1;
  return (
    <div className="mb-7">
      <p className="font-serif text-sm text-gold italic">Step 0{visibleSteps(solo).findIndex((s) => s.id === n) + 1}</p>
      <h3 className="mt-1 font-serif text-3xl text-starlight sm:text-4xl">{title}</h3>
      {hint && <p className="mt-2 text-sm text-haze">{hint}</p>}
    </div>
  );
}

function StepService({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { services } = useContent();
  const money = useMoney();
  return (
    <fieldset>
      <legend className="sr-only">Select a service</legend>
      <StepTitle n={1} title="Select a service" hint="Prices are starting prices; your stylist will confirm after consultation." />
      <div className="grid gap-3 sm:grid-cols-2">
        {services.map((s) => {
          const selected = value === s.id;
          return (
            <label
              key={s.id}
              className={cn(
                "group relative flex cursor-pointer items-center gap-4 rounded-2xl border p-3 pr-4 transition-all duration-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold",
                selected ? "border-gold/70 bg-gold/[0.07]" : "border-starlight/10 hover:border-starlight/30",
              )}
            >
              <input type="radio" name="service" value={s.id} checked={selected} onChange={() => onChange(s.id)} className="sr-only" />
              <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl">
                <Image src={s.image} alt="" fill sizes="56px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-serif text-xl leading-tight text-starlight">{s.name}</span>
                <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-haze">
                  <span className="flex items-center gap-1 whitespace-nowrap">
                    <Clock className="h-3 w-3" /> {s.duration}
                  </span>
                  <span className="whitespace-nowrap">from {money(s.price)}</span>
                </span>
              </span>
              <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all", selected ? "border-gold bg-gold text-void" : "border-starlight/25")}>
                {selected && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function StepStylist({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { stylists } = useContent();
  const options = [{ id: ANY_STYLIST, role: "Any available stylist", specialization: "We'll match you with the best expert", image: "" }, ...stylists];
  return (
    <fieldset>
      <legend className="sr-only">Select a stylist</legend>
      <StepTitle n={2} title="Choose your stylist" hint="Have a favourite? Choose them - or leave it with us." />
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((s) => {
          const selected = value === s.id;
          return (
            <label
              key={s.id}
              className={cn(
                "flex cursor-pointer items-center gap-4 rounded-2xl border p-3 pr-4 transition-all duration-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold",
                selected ? "border-gold/70 bg-gold/[0.07]" : "border-starlight/10 hover:border-starlight/30",
                s.id === ANY_STYLIST && "sm:col-span-2",
              )}
            >
              <input type="radio" name="stylist" value={s.id} checked={selected} onChange={() => onChange(s.id)} className="sr-only" />
              <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gold/20 text-gold">
                {s.image ? <Image src={s.image} alt="" fill sizes="56px" className="object-cover" /> : <span className="font-serif text-2xl italic">✦</span>}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-serif text-xl leading-tight text-starlight">{s.role}</span>
                <span className="mt-0.5 block text-xs text-haze">{s.specialization}</span>
              </span>
              <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all", selected ? "border-gold bg-gold text-void" : "border-starlight/25")}>
                {selected && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function StepDateTime({
  now,
  date,
  time,
  slots,
  duration,
  onDate,
  onTime,
}: {
  now: Date | null;
  date: string;
  time: string;
  slots: string[];
  duration?: string;
  onDate: (d: string) => void;
  onTime: (t: string) => void;
}) {
  const { settings: site } = useContent();
  const [offset, setOffset] = useState(0); // months from the current month
  const grouped = groupSlots(slots);

  if (!now) return <div className="h-80 animate-pulse rounded-2xl bg-cosmos/50" aria-label="Loading calendar" />;

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + site.booking.maxDaysAhead);
  const month = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const maxOffset = (maxDate.getFullYear() - today.getFullYear()) * 12 + maxDate.getMonth() - today.getMonth();
  const lead = (month.getDay() + 6) % 7; // Monday-first grid
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const todaySlotsLeft = getTimeSlots(site, toISODate(today), 30, now).length > 0;

  return (
    <div>
      <StepTitle n={3} title="Pick a date & time" hint={duration ? `Your service takes about ${duration}.` : undefined} />
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Calendar */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="font-serif text-2xl text-starlight">{month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setOffset((o) => o - 1)} disabled={offset === 0} className="flex h-10 w-10 items-center justify-center rounded-full border border-starlight/15 transition hover:bg-gold hover:text-void disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-starlight" aria-label="Previous month">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setOffset((o) => o + 1)} disabled={offset >= maxOffset} className="flex h-10 w-10 items-center justify-center rounded-full border border-starlight/15 transition hover:bg-gold hover:text-void disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-starlight" aria-label="Next month">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center" role="group" aria-label="Choose a date">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
              <span key={d} className="eyebrow py-2 text-[0.55rem] text-haze" aria-hidden>
                {d}
              </span>
            ))}
            {Array.from({ length: lead }, (_, i) => (
              <span key={`b${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const d = new Date(month.getFullYear(), month.getMonth(), i + 1);
              const iso = toISODate(d);
              const past = d < today;
              const closed = isClosed(site, d);
              const tooFar = d > maxDate;
              const noneLeftToday = iso === toISODate(today) && !todaySlotsLeft;
              const disabled = past || closed || tooFar || noneLeftToday;
              const selected = date === iso;
              const isToday = iso === toISODate(today);
              return (
                <button
                  key={iso}
                  type="button"
                  disabled={disabled}
                  onClick={() => onDate(iso)}
                  aria-pressed={selected}
                  aria-label={`${formatDateLong(iso)}${closed ? " - closed" : ""}`}
                  className={cn(
                    "relative mx-auto flex aspect-square w-full max-w-11 items-center justify-center rounded-full text-sm transition-all duration-300",
                    selected && "bg-gold text-void shadow-lg shadow-gold/30",
                    !selected && !disabled && "text-starlight hover:bg-nebula",
                    disabled && "cursor-not-allowed text-haze/35",
                    closed && !past && !tooFar && "line-through",
                  )}
                >
                  {i + 1}
                  {isToday && <span className={cn("absolute bottom-1 h-1 w-1 rounded-full", selected ? "bg-void" : "bg-gold")} />}
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-haze">Struck-through days are closed. Bookings open {site.booking.maxDaysAhead} days ahead.</p>
        </div>

        {/* Slots */}
        <div>
          <p className="font-serif text-2xl text-starlight">{date ? fromISODate(date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" }) : "Available times"}</p>
          {!date ? (
            <div className="mt-4 flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-starlight/15 text-center text-sm text-haze">
              <CalendarDays className="mb-3 h-6 w-6 text-gold" strokeWidth={1.5} />
              Select a date to see times
            </div>
          ) : slots.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-cosmos p-5 text-sm text-lilac">No times left on this day for this service. Please choose another date.</p>
          ) : (
            <div className="mt-4 space-y-5" role="radiogroup" aria-label="Choose a time">
              {(Object.keys(grouped) as (keyof typeof grouped)[]).map((g) =>
                grouped[g].length ? (
                  <div key={g}>
                    <p className="eyebrow mb-2 text-[0.56rem] text-haze">{g}</p>
                    <div className="grid grid-cols-3 gap-2 min-[430px]:grid-cols-4 md:grid-cols-3 xl:grid-cols-4">
                      {grouped[g].map((t) => (
                        <button
                          key={t}
                          type="button"
                          role="radio"
                          aria-checked={time === t}
                          onClick={() => onTime(t)}
                          className={cn(
                            "h-11 rounded-full border text-xs font-medium transition-all duration-300",
                            time === t ? "border-gold bg-gold text-void" : "border-starlight/12 text-starlight hover:border-starlight/40",
                          )}
                        >
                          {formatTime(t)}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null,
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow mb-2 flex items-center justify-between text-[0.6rem] text-lilac">
        {label}
        {optional ? <span className="text-haze/70 normal-case tracking-normal">Optional</span> : <span className="text-orchid">*</span>}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p id={`${id}-error`} className="mt-1.5 text-xs text-orchid" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const inputCls = (err?: string) =>
  cn(
    "w-full rounded-2xl border bg-cosmos/50 px-4 text-base text-starlight placeholder:text-haze/60 transition focus:bg-space focus:outline-none focus:ring-2 focus:ring-gold/50",
    err ? "border-orchid" : "border-starlight/12 focus:border-gold",
  );

function StepDetails({ form, errors, onChange, onBlur }: { form: BookingRequest; errors: DetailErrors; onChange: (p: Partial<BookingRequest>) => void; onBlur: () => void }) {
  return (
    <div>
      <StepTitle n={4} title="Your details" hint="We'll only use these to confirm your appointment." />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="bk-name" label="Full name" error={errors.name}>
          <input id="bk-name" autoComplete="name" value={form.name} onChange={(e) => onChange({ name: e.target.value })} onBlur={onBlur} aria-invalid={!!errors.name} aria-describedby={errors.name ? "bk-name-error" : undefined} className={cn(inputCls(errors.name), "h-13")} placeholder="Your name" />
        </Field>
        <Field id="bk-phone" label="Phone number" error={errors.phone}>
          <input id="bk-phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => onChange({ phone: e.target.value })} onBlur={onBlur} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "bk-phone-error" : undefined} className={cn(inputCls(errors.phone), "h-13")} placeholder="+00 000 000 000" />
        </Field>
        <div className="sm:col-span-2">
          <Field id="bk-email" label="Email address" optional error={errors.email}>
            <input id="bk-email" type="email" inputMode="email" autoComplete="email" value={form.email} onChange={(e) => onChange({ email: e.target.value })} onBlur={onBlur} aria-invalid={!!errors.email} aria-describedby={errors.email ? "bk-email-error" : undefined} className={cn(inputCls(errors.email), "h-13")} placeholder="you@example.com" />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field id="bk-notes" label="Special requests" optional>
            <textarea id="bk-notes" rows={4} maxLength={500} value={form.notes} onChange={(e) => onChange({ notes: e.target.value })} className={cn(inputCls(), "resize-none py-3.5")} placeholder="Inspiration, hair history, allergies or anything we should know…" />
          </Field>
          <p className="mt-1 text-right text-[0.65rem] text-haze">{form.notes.length}/500</p>
        </div>
      </div>
    </div>
  );
}

function StepReview({ form, onEdit }: { form: BookingRequest; onEdit: (n: number) => void }) {
  const { services, stylists } = useContent();
  const money = useMoney();
  const service = services.find((s) => s.id === form.serviceId);
  const stylist = stylists.find((s) => s.id === form.stylistId);
  const rows: { label: string; value: string; step: number }[] = [
    { label: "Service", value: service ? `${service.name} · ${service.duration} · from ${money(service.price)}` : "-", step: 1 },
    ...(stylists.length > 1 ? [{ label: "Stylist", value: stylist ? stylist.role : "Any available stylist", step: STYLIST_STEP }] : []),
    { label: "Date & time", value: `${formatDateLong(form.date)} at ${formatTime(form.time)}`, step: 3 },
    { label: "Name", value: form.name, step: 4 },
    { label: "Phone", value: form.phone, step: 4 },
    ...(form.email ? [{ label: "Email", value: form.email, step: 4 }] : []),
    ...(form.notes ? [{ label: "Requests", value: form.notes, step: 4 }] : []),
  ];
  return (
    <div>
      <StepTitle n={5} title="Review your request" hint="Check everything looks right, then confirm to prepare your WhatsApp message." />
      <dl className="divide-y divide-starlight/10 rounded-2xl border border-starlight/10">
        {rows.map((r) => (
          <div key={r.label} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-start sm:gap-6 sm:px-6">
            <dt className="eyebrow w-28 shrink-0 pt-1 text-[0.58rem] text-haze">{r.label}</dt>
            <dd className="flex-1 text-sm whitespace-pre-line text-starlight">{r.value}</dd>
            <button type="button" onClick={() => onEdit(r.step)} className="self-start text-xs text-gold underline-offset-4 hover:underline">
              Edit
            </button>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Confirmation({ result, form, onReset }: { result: BookingResult; form: BookingRequest; onReset: () => void }) {
  const { services, stylists, settings: site } = useContent();
  const service = services.find((s) => s.id === form.serviceId);
  const stylist = stylists.find((s) => s.id === form.stylistId);
  const link = whatsappLink(site, bookingMessage(site, form, service, stylist, result.reference));

  return (
    <motion.div className="p-6 text-center sm:p-10 lg:p-14" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
      <motion.div
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gold/15 ring-1 ring-gold/50 shadow-[0_0_40px_-6px_rgb(220_183_111/0.6)]"
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 16, delay: 0.1 }}
      >
        <svg viewBox="0 0 24 24" className="h-9 w-9 text-gold" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.35, ease: luxeEase }} />
        </svg>
      </motion.div>

      <p className="eyebrow mt-8 text-gold">{result.mode === "live" ? "Request received" : "Request ready"}</p>
      <h3 className="display mt-3 text-4xl text-starlight sm:text-5xl">
        Almost there, <em className="font-light text-gold-shimmer">{form.name.trim().split(" ")[0]}.</em>
      </h3>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-lilac sm:text-base">
        {result.mode === "live"
          ? "Your request has been sent to the salon. We'll confirm your appointment shortly - you can also message us on WhatsApp."
          : "Your appointment is not booked yet. Send your request on WhatsApp and the salon will confirm availability with you."}
      </p>

      <div className="mx-auto mt-8 max-w-md rounded-2xl border border-starlight/10 bg-cosmos/60 p-5 text-left text-sm">
        <p className="eyebrow mb-3 text-[0.56rem] text-haze">Booking summary · Ref {result.reference}</p>
        <ul className="space-y-1.5 text-starlight">
          <li>{service?.name} <span className="text-haze">· {service?.duration}</span></li>
          <li>{stylist ? stylist.role : "Any available stylist"}</li>
          <li>{formatDateLong(form.date)} · {formatTime(form.time)}</li>
        </ul>
      </div>

      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <a href={link} target="_blank" rel="noopener noreferrer" className="group inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-8 text-[0.72rem] font-medium tracking-[0.14em] text-white uppercase transition hover:bg-[#1ebe5b] hover:shadow-lg">
          <MessageCircle className="h-4 w-4" /> Send via WhatsApp
        </a>
        <Button variant="outline" size="lg" onClick={onReset}>
          New booking
        </Button>
      </div>
      {result.mode === "demo" && (
        <p className="mx-auto mt-6 max-w-sm text-[0.7rem] leading-relaxed text-haze">
          Demo mode: no booking system is connected yet, so nothing has been stored. WhatsApp opens with your details pre-filled.
        </p>
      )}
    </motion.div>
  );
}

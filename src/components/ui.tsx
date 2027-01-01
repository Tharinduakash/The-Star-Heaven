"use client";

import { motion, useInView, type HTMLMotionProps } from "framer-motion";
import { useRef, type ReactNode } from "react";
import type { SectionHeadingContent } from "@/content/schema";
import { useSettings } from "./ContentContext";

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const luxeEase = [0.22, 1, 0.36, 1] as const;

/** Fade-up on scroll. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
  ...rest
}: { children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" } & Omit<
  HTMLMotionProps<"div">,
  "children"
>) {
  const anim = {
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.9, ease: luxeEase, delay },
    className,
  };
  if (as === "li")
    return (
      <motion.li {...anim} {...(rest as HTMLMotionProps<"li">)}>
        {children}
      </motion.li>
    );
  return (
    <motion.div {...anim} {...rest}>
      {children}
    </motion.div>
  );
}

/** Image wrapper that unveils with a clip-path wipe. The unclipped outer box is
 *  what gets observed, so visibility detection never depends on the clip. */
export function ClipReveal({
  children,
  className,
  delay = 0,
  from = "bottom",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  from?: "bottom" | "left";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -80px 0px" });
  const hidden = from === "bottom" ? "inset(100% 0% 0% 0%)" : "inset(0% 100% 0% 0%)";
  return (
    <div ref={ref} className={className}>
      <motion.div
        className="relative h-full w-full"
        initial={{ clipPath: hidden }}
        animate={{ clipPath: inView ? "inset(0% 0% 0% 0%)" : hidden }}
        transition={{ duration: 1.3, ease: luxeEase, delay }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Section title: a quiet gold line of text, the headline, then an optional introduction. */
export function Title({ eyebrow, h, intro }: { eyebrow?: string; h: Pick<SectionHeadingContent, "title" | "accent" | "titleEnd">; intro?: string }) {
  return (
    <Reveal className="max-w-3xl">
      {eyebrow && <p className="text-base text-gold">{eyebrow}</p>}
      {(h.title || h.accent) && (
        <h2 className="display mt-3 text-[2.7rem] text-balance text-starlight sm:text-6xl">
          <HeadingText h={h} />
        </h2>
      )}
      {intro && <p className="mt-6 max-w-xl text-base leading-relaxed text-lilac sm:text-lg">{intro}</p>}
    </Reveal>
  );
}

type BtnProps = {
  variant?: "solid" | "outline" | "ghost" | "light";
  size?: "md" | "lg" | "sm";
  className?: string;
  children: ReactNode;
};

export const buttonClasses = ({ variant = "solid", size = "md", className }: Omit<BtnProps, "children">) =>
  cn(
    "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-medium tracking-[0.14em] uppercase transition-all duration-500 ease-luxe disabled:cursor-not-allowed disabled:opacity-40",
    size === "lg" && "h-14 px-8 text-[0.72rem]",
    size === "md" && "h-12 px-7 text-[0.68rem]",
    size === "sm" && "h-10 px-5 text-[0.64rem]",
    // gold, with a light sweep across it on hover
    (variant === "solid" || variant === "light") &&
      "bg-[linear-gradient(110deg,var(--color-gold),var(--color-gold-light)_45%,var(--color-gold))] text-void shadow-[0_10px_34px_-12px_rgb(220_183_111/0.55)] hover:shadow-[0_16px_46px_-10px_rgb(220_183_111/0.75)] hover:-translate-y-0.5 after:absolute after:inset-y-0 after:-left-1/2 after:w-1/3 after:-skew-x-12 after:bg-white/45 after:blur-md after:transition-transform after:duration-1000 after:ease-luxe hover:after:translate-x-[450%]",
    variant === "outline" && "border border-starlight/25 bg-starlight/[0.03] text-starlight backdrop-blur hover:border-gold hover:bg-gold hover:text-void hover:shadow-[0_0_30px_-6px_rgb(220_183_111/0.5)]",
    variant === "ghost" && "text-starlight hover:text-gold",
    className,
  );

export function Button({
  variant,
  size,
  className,
  children,
  ...rest
}: BtnProps & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children">) {
  return (
    <button type="button" className={buttonClasses({ variant, size, className })} {...rest}>
      {children}
    </button>
  );
}

/**
 * Dark hover for photos: the picture deepens and a fine gold line appears.
 * Put both inside a `group`; the photo itself gets `photoHover`.
 */
export const photoHover = "object-cover transition-transform duration-[1.2s] ease-luxe group-hover:scale-[1.04]";
export function PhotoVeil({ caption = true }: { caption?: boolean }) {
  return (
    <>
      {caption && <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/85 via-void/15 to-transparent" />}
      <span className="pointer-events-none absolute inset-0 bg-void/65 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
      <span className="pointer-events-none absolute inset-3 rounded-[inherit] border border-gold/60 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
    </>
  );
}

/** Small tag shown on unconfirmed content while `site.showPlaceholderNotes` is on. */
export function Placeholder({ children = "Placeholder", className }: { children?: ReactNode; className?: string }) {
  const settings = useSettings();
  if (!settings.showPlaceholderNotes) return null;
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-full border border-dashed border-gold/60 bg-space/70 px-2.5 py-1 text-[0.62rem] font-medium tracking-[0.12em] text-lilac uppercase backdrop-blur",
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
      {children}
    </span>
  );
}

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("flex gap-1 text-gold", className)} role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={cn("h-4 w-4", i < rating ? "fill-current" : "fill-current opacity-25")} aria-hidden>
          <path d="M10 1.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6L10 15l-5.4 3 1.2-6L1.3 7.8l6.1-.7z" />
        </svg>
      ))}
    </span>
  );
}

export const formatMoney = (currency: string, n: number) => `${currency} ${n.toLocaleString("en-US")}`;

/** Price formatter using the currency from Admin → Settings. */
export function useMoney() {
  const { currency } = useSettings();
  return (n: number) => formatMoney(currency, n);
}

/** Renders an admin-editable heading: title, an italic gold accent, then the rest. */
export function HeadingText({ h }: { h: Pick<SectionHeadingContent, "title" | "accent" | "titleEnd"> }) {
  return (
    <>
      {h.title}
      {h.accent && (
        <>
          {h.title && " "}
          <em className="font-light text-gold-shimmer">{h.accent}</em>
        </>
      )}
      {h.titleEnd && <> {h.titleEnd}</>}
    </>
  );
}

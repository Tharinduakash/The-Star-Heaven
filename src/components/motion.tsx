"use client";

import { easeIn, easeOut, motion, useMotionValue, useSpring, useTransform, type HTMLMotionProps, type MotionValue } from "framer-motion";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

/** How far an element is from its resting place. Distances in px, angles in degrees. */
type Pose = { x?: number; y?: number; scale?: number; rotate?: number; tiltX?: number; tiltY?: number };

/** Each move pairs the way in (from below the screen) with the way out (past the top). */
const moves = {
  rise: { in: { y: 70 }, out: { y: -50, scale: 0.97 } },
  left: { in: { x: -120, rotate: -2 }, out: { x: -70, y: -20 } },
  right: { in: { x: 120, rotate: 2 }, out: { x: 70, y: -20 } },
  /** In from one side, out to the other. */
  crossLeft: { in: { x: -110, y: 30 }, out: { x: 110, rotate: 1.5 } },
  crossRight: { in: { x: 110, y: 30 }, out: { x: -110, rotate: -1.5 } },
  zoom: { in: { scale: 0.82, y: 40 }, out: { scale: 0.9, y: -30 } },
  /** Lies back, then stands up to face the visitor. */
  flip: { in: { tiltX: 38, y: 80, scale: 0.94 }, out: { tiltX: -24, y: -30, scale: 0.94 } },
  doorLeft: { in: { tiltY: 34, x: -90, scale: 0.94 }, out: { tiltY: -16, x: -50, scale: 0.94 } },
  doorRight: { in: { tiltY: -34, x: 90, scale: 0.94 }, out: { tiltY: 16, x: 50, scale: 0.94 } },
  spin: { in: { rotate: -7, scale: 0.84, y: 70 }, out: { rotate: 5, scale: 0.92, y: -40 } },
} satisfies Record<string, { in: Pose; out: Pose }>;

export type Move = keyof typeof moves;

/** `amount` 1 = fully away, 0 = at rest. `--move` (globals.css) shortens the distances on phones. */
function poseAt({ x = 0, y = 0, scale = 1, rotate = 0, tiltX = 0, tiltY = 0 }: Pose, amount: number) {
  // Exactly "none" at rest, so text stays sharp and sticky or fixed children behave normally.
  if (amount < 0.001) return "none";
  const n = (v: number) => (v * amount).toFixed(2);
  return `perspective(1100px) translate3d(calc(${n(x)}px * var(--move)), calc(${n(y)}px * var(--move)), 0) rotate(${n(rotate)}deg) rotateX(${n(tiltX)}deg) rotateY(${n(tiltY)}deg) scale(${(1 + (scale - 1) * amount).toFixed(4)})`;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/* One scroll listener for every moving element. Positions are remembered and only measured again when the layout
 * changes, because measuring each element on every frame is too slow for ordinary phones. */
type Tracked = { el: HTMLElement; enter: number; progress: MotionValue<number>; top: number; height: number; sticky: boolean };
const tracked = new Set<Tracked>();
let queued = 0;
let stale = true;
let observer: ResizeObserver | undefined;

/** Distance from the top of the page, without transforms (so the movement never affects its own measurement). */
function pageTop(el: HTMLElement) {
  let top = 0;
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) top += e.offsetTop;
  return top;
}

function isSticky(el: HTMLElement) {
  for (let e: HTMLElement | null = el; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === "sticky") return true;
  return false;
}

function update() {
  queued = 0;
  const vh = window.innerHeight;
  const y = window.scrollY;
  // Leaving starts just above where a section title rests after a menu link, and ends behind the menu bar.
  const [leave, gone] = window.innerWidth < 640 ? [145, 20] : [200, 40];
  if (stale) {
    for (const t of tracked) {
      t.sticky = isSticky(t.el);
      t.top = pageTop(t.el);
      t.height = t.el.offsetHeight;
    }
    stale = false;
  }
  for (const t of tracked) {
    const top = (t.sticky ? pageTop(t.el) : t.top) - y;
    const bottom = top + t.height;
    const entered = clamp((vh - top) / (vh * (1 - t.enter)));
    const left = clamp((leave - bottom) / (leave - gone));
    const p = left > 0 ? (2 + left) / 3 : entered < 1 ? entered / 3 : 0.5;
    if (p !== t.progress.get()) t.progress.set(p);
  }
}

const schedule = () => {
  queued ||= requestAnimationFrame(update);
};
const remeasure = () => {
  stale = true;
  schedule();
};

function track(item: Tracked) {
  if (!tracked.size) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", remeasure);
    // Also covers height changes without scrolling: gallery filter, FAQ answers, booking steps.
    observer = new ResizeObserver(remeasure);
    observer.observe(document.body);
  }
  tracked.add(item);
  remeasure();
  return () => {
    tracked.delete(item);
    if (tracked.size) return;
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", remeasure);
    observer?.disconnect();
  };
}

/**
 * Follows an element through the screen: 0-1/3 while it enters, 1/2 while it is being read, 2/3-1 while it leaves.
 * `enter` = screen height (0 top, 1 bottom) at which it has arrived.
 */
function usePassage(ref: React.RefObject<HTMLElement | null>, enter: number) {
  const progress = useMotionValue(0);
  useEffect(() => (ref.current ? track({ el: ref.current, enter, progress, top: 0, height: 0, sticky: false }) : undefined), [ref, enter, progress]);
  return useSpring(progress, { stiffness: 190, damping: 27, mass: 0.45, restDelta: 0.0005 });
}

/** How far "away" the element is now: [entering 1→0, leaving 0→1]. */
const away = (p: number, lag: number): [number, number] => [1 - easeOut(clamp((p * 3 - lag) / (1 - lag))), easeIn(clamp(p * 3 - 2))];

type RevealProps = {
  children: ReactNode;
  move?: Move;
  /** 0-0.6: arrives later than its neighbours. */
  delay?: number;
  /** Screen height (0 top, 1 bottom) at which it has arrived. */
  enter?: number;
  /** Only move out: for things on the first screen, which have their own opening animation. */
  exitOnly?: boolean;
  className?: string;
  as?: "div" | "li";
} & Omit<HTMLMotionProps<"div">, "children" | "style">;

/** Moves in as it enters the screen and out as it leaves, in both scroll directions. */
export function Reveal({ children, move = "rise", delay = 0, enter = 0.76, exitOnly, className, as = "div", ...rest }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const p = usePassage(ref, enter);
  const lag = Math.min(delay * 1.5, 0.6);
  const transform = useTransform(p, (v) => {
    const [i, o] = away(v, lag);
    return o > 0 ? poseAt(moves[move].out, o) : exitOnly ? "none" : poseAt(moves[move].in, i);
  });
  const opacity = useTransform(p, (v) => {
    const [i, o] = away(v, lag);
    return o > 0 ? 1 - o : exitOnly ? 1 : 1 - i;
  });
  const props = { className: `scroll-move ${className ?? ""}`, style: { transform, opacity } };
  if (as === "li")
    return (
      <motion.li ref={ref as unknown as React.RefObject<HTMLLIElement>} {...(rest as HTMLMotionProps<"li">)} {...props}>
        {children}
      </motion.li>
    );
  return (
    <motion.div ref={ref} {...rest} {...props}>
      {children}
    </motion.div>
  );
}

/** A photo that is unveiled by a wipe while it settles from a close-up, and drifts back as it leaves. */
export function ClipReveal({ children, className, delay = 0, from = "bottom" }: { children: ReactNode; className?: string; delay?: number; from?: "bottom" | "left" }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = usePassage(ref, 0.5);
  const lag = Math.min(delay * 1.5, 0.6);
  const clipPath = useTransform(p, (v) => {
    const hidden = away(v, lag)[0] * 100;
    if (hidden < 0.05) return "none";
    return from === "bottom" ? `inset(${hidden.toFixed(2)}% 0% 0% 0% round 0.5rem)` : `inset(0% ${hidden.toFixed(2)}% 0% 0% round 0.5rem)`;
  });
  const transform = useTransform(p, (v) => {
    const [i, o] = away(v, lag);
    return o > 0 ? poseAt({ scale: 0.88, y: -30, rotate: -2 }, o) : poseAt({ scale: 1.14 }, i);
  });
  const opacity = useTransform(p, (v) => 1 - away(v, lag)[1]);
  return (
    <div ref={ref} className={className}>
      <motion.div className="scroll-move relative h-full w-full" style={{ clipPath, transform, opacity }}>
        {children}
      </motion.div>
    </div>
  );
}

/** Mouse position over an area, from -0.5 to 0.5 each way, softly followed. Touch is ignored. */
export function usePointer() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spring = { stiffness: 140, damping: 18, mass: 0.5 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);
  return {
    x: sx,
    y: sy,
    handlers: {
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left) / r.width - 0.5);
        y.set((e.clientY - r.top) / r.height - 0.5);
      },
      onPointerLeave: () => {
        x.set(0);
        y.set(0);
      },
    },
  };
}

/** Leans gently towards the mouse. */
export function Tilt({ children, className, max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const { x, y, handlers } = usePointer();
  const transform = useTransform([x, y], ([px, py]: number[]) =>
    Math.abs(px) + Math.abs(py) < 0.002 ? "none" : `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`,
  );
  // The outer box stays flat and takes the mouse, so the lean never changes what is being pointed at.
  return (
    <div className={className} {...handlers}>
      <motion.div className="scroll-move h-full w-full" style={{ transform }}>
        {children}
      </motion.div>
    </div>
  );
}

/** Shifts with the mouse; a larger `depth` looks closer to the visitor. */
export function Depth({ pointer, depth, className, children }: { pointer: { x: MotionValue<number>; y: MotionValue<number> }; depth: number; className?: string; children: ReactNode }) {
  const transform = useTransform([pointer.x, pointer.y], ([px, py]: number[]) =>
    Math.abs(px) + Math.abs(py) < 0.002 ? "none" : `translate3d(${(px * depth).toFixed(2)}px, ${(Math.max(0, py) * depth * 0.4).toFixed(2)}px, 0)`,
  );
  return (
    <motion.div className={`scroll-move ${className ?? ""}`} style={{ transform }}>
      {children}
    </motion.div>
  );
}

"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type Variants } from "framer-motion";
import { useEffect, useRef, useState } from "react";

export const EASE_ENTER = [0.16, 1, 0.3, 1] as const;
export const EASE_STD = [0.2, 0, 0, 1] as const;

/** Fades and slides in when scrolled into view. `fade={false}` only slides, for the first thing on a page (so it paints at once). */
export function Reveal({ children, className, delay = 0, y = 24, as = "div", fade = true }: { children: React.ReactNode; className?: string; delay?: number; y?: number; as?: "div" | "section" | "li" | "span"; fade?: boolean }) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: fade ? 0 : 1, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ duration: 0.4, delay, ease: EASE_ENTER }}
    >
      {children}
    </M>
  );
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_ENTER } },
};

export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={container} initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -60px 0px" }}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={item}>
      {children}
    </motion.div>
  );
}

export function WordsReveal({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="inline-block"
          initial={{ opacity: 0, y: "0.4em" }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 + i * 0.06, ease: EASE_ENTER }}
        >
          {w}
          {i < words.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </span>
  );
}

export function Parallax({ children, className, distance = 40 }: { children: React.ReactNode; className?: string; distance?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-distance / 2, distance / 2]);
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}

export function CountUp({ to, suffix = "", className }: { to: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(mv, to, { duration: 1.4, ease: EASE_ENTER, onUpdate: (v) => setVal(Math.round(v)) });
    return () => c.stop();
  }, [inView, to, mv]);
  return (
    <span ref={ref} className={className}>
      {val.toLocaleString("en-PK")}
      {suffix}
    </span>
  );
}

/** Number that rolls when value changes */
export function RollingNumber({ value, format }: { value: number; format?: (n: number) => string }) {
  const mv = useMotionValue(value);
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.35, ease: EASE_STD, onUpdate: (v) => setDisplay(Math.round(v)) });
    return () => c.stop();
  }, [value, mv]);
  return <span className="tabular-nums">{format ? format(display) : display}</span>;
}

/** Page heading that shrinks as the page scrolls down and grows back to full size on the way up, for as long as it is on screen. */
export function ScrollHeading({ children, className = "", to = 0.5 }: { children: React.ReactNode; className?: string; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const scale = useTransform(scrollY, (y) => {
    const box = ref.current?.getBoundingClientRect(); // the wrapper keeps its full size, so nothing below moves
    if (!box || reduce) return 1;
    const start = Math.max(0, box.top + y - window.innerHeight * 0.5); // a heading low on the first screen waits its turn
    const end = box.bottom + y - 72; // gone behind the menu bar
    const done = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
    return 1 - (1 - to) * done;
  });
  const smooth = useSpring(scale, { stiffness: 320, damping: 38, mass: 0.6 });
  return (
    <div ref={ref}>
      <motion.h1 style={{ scale: smooth }} className={`origin-bottom-left rtl:origin-bottom-right ${className}`}>
        {children}
      </motion.h1>
    </div>
  );
}

"use client";

import { motion, useReducedMotion } from "framer-motion";

const PATHS = {
  arrow: { vb: "0 0 120 80", d: ["M6 14 C 36 4, 78 10, 96 52", "M80 46 L 97 56 L 104 37"] },
  squiggle: { vb: "0 0 160 30", d: ["M4 18 C 16 4, 28 4, 36 16 S 56 30, 66 16 S 88 2, 98 16 S 120 30, 130 16 S 150 4, 156 14"] },
  star: { vb: "0 0 60 60", d: ["M30 6 L36 23 L54 24 L40 35 L45 53 L30 43 L15 53 L20 35 L6 24 L24 23 Z"] },
  underline: { vb: "0 0 220 24", d: ["M4 16 C 60 6, 150 4, 216 12", "M30 20 C 90 14, 150 14, 196 18"] },
  loop: { vb: "0 0 120 60", d: ["M4 40 C 30 40, 40 8, 60 10 C 80 12, 74 44, 56 40 C 40 36, 56 10, 84 18 C 100 22, 108 34, 116 30"] },
  sparkle: { vb: "0 0 50 50", d: ["M25 4 L25 18", "M25 32 L25 46", "M4 25 L18 25", "M32 25 L46 25"] },
} as const;

type Kind = keyof typeof PATHS;

/** A hand-drawn doodle that draws itself when scrolled into view. Decorative only. */
export default function Doodle({ kind, className, color = "currentColor", strokeWidth = 4 }: { kind: Kind; className?: string; color?: string; strokeWidth?: number }) {
  const reduce = useReducedMotion();
  const p = PATHS[kind];
  return (
    <svg viewBox={p.vb} className={className} fill="none" aria-hidden="true" focusable="false">
      {p.d.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.9, delay: 0.15 + i * 0.35, ease: "easeInOut" }}
        />
      ))}
    </svg>
  );
}

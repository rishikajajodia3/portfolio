"use client";

import { useEffect, useState } from "react";

const GLYPHS = "!<>-_\\/[]{}—=+*^?#abcdefghijkmnpqrstuvwxyz";

/** Scrambles from random glyphs into `text` once on load. Screen readers get the plain text. */
export default function ScrambleText({ text, className }: { text: string; className?: string }) {
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const chars = text.split("");
    // each letter settles at a staggered time
    const settle = chars.map((_, i) => 250 + i * 55 + Math.random() * 250);
    const startAt = performance.now();
    let raf = 0;
    let lastSwap = 0;
    const tick = (now: number) => {
      const t = now - startAt;
      if (now - lastSwap > 45) {
        lastSwap = now;
        setOut(
          chars
            .map((c, i) => (c === " " || t >= settle[i] ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
            .join("")
        );
      }
      if (t < Math.max(...settle)) raf = requestAnimationFrame(tick);
      else setOut(text);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{out}</span>
    </span>
  );
}

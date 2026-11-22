"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { skills } from "@/data/content";
import SectionHeading from "./SectionHeading";
import { skillColor } from "./skillColors";

// matter.js is only downloaded on desktop, once the section is close to the viewport
const SkillsPhysics = dynamic(() => import("./SkillsPhysics"), { ssr: false });

function StaticGrid() {
  return (
    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {skills.map((g) => (
        <div key={g.name} className="card p-5">
          <h3 className="font-display text-xl font-bold">{g.name}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {g.items.map((s) => (
              <li key={s} className={`chip px-3 py-1 text-sm font-semibold ${skillColor[g.color]}`}>
                {s}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function Skills() {
  const ref = useRef<HTMLElement>(null);
  const [physics, setPhysics] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    if (!mq.matches || !ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setPhysics(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} id="skills" aria-labelledby="skills-title" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <SectionHeading id="skills-title" kicker="My toolbox" title="Skills" doodle="loop" color="#ff6b57" />
      {physics ? <SkillsPhysics /> : <StaticGrid />}
    </section>
  );
}

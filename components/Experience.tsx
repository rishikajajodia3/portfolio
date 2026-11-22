"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { experience } from "@/data/content";
import SectionHeading from "./SectionHeading";

const dots = ["bg-coral", "bg-cobalt", "bg-sun"];

export default function Experience() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  return (
    <section id="experience" aria-labelledby="experience-title" className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
      <SectionHeading id="experience-title" kicker="Where I've worked" title="Experience" doodle="underline" color="#ffc93c" />
      <div ref={ref} className="relative mt-12 pl-10 sm:pl-14">
        {/* track + self-drawing line */}
        <div aria-hidden="true" className="absolute bottom-2 left-[13px] top-2 w-1 rounded-full bg-ink/10 sm:left-[21px]" />
        <motion.div
          aria-hidden="true"
          className="absolute bottom-2 left-[13px] top-2 w-1 origin-top rounded-full bg-ink sm:left-[21px]"
          style={{ scaleY: reduce ? 1 : scaleY }}
        />
        <ol className="space-y-10">
        {experience.map((job, i) => (
          <motion.li
            key={job.org}
            className="relative"
            initial={reduce ? false : { opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <span
              aria-hidden="true"
              className={`absolute -left-10 top-6 h-7 w-7 rounded-full border-[2.5px] border-ink sm:-left-14 sm:h-9 sm:w-9 ${dots[i % dots.length]}`}
            />
            <article className="card p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div>
                  <h3 className="font-display text-2xl font-bold sm:text-3xl">{job.role}</h3>
                  <p className="mt-1 font-semibold text-ink-soft">
                    {job.org} <span aria-hidden="true">·</span> {job.location}
                  </p>
                </div>
                <p className="chip bg-cream px-3 py-1 text-sm font-semibold">{job.period}</p>
              </div>
              <ul className="mt-4 space-y-2">
                {job.points.map((pt) => (
                  <li key={pt} className="flex gap-3 leading-relaxed text-ink-soft">
                    <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-coral" />
                    {pt}
                  </li>
                ))}
              </ul>
            </article>
          </motion.li>
        ))}
        </ol>
      </div>
    </section>
  );
}

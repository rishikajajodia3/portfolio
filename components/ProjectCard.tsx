"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import type { Project } from "@/data/content";
import LazyVideo from "./LazyVideo";
import { GitHubIcon } from "./Icons";

const accent = {
  coral: { bg: "bg-coral", soft: "bg-coral/15", text: "text-coral-deep" },
  cobalt: { bg: "bg-cobalt", soft: "bg-cobalt/10", text: "text-cobalt-deep" },
  sun: { bg: "bg-sun", soft: "bg-sun/25", text: "text-ink" },
};

export default function ProjectCard({ project, index, hasVideo }: { project: Project; index: number; hasVideo: boolean }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rx = useSpring(useTransform(py, [-0.5, 0.5], [4, -4]), { stiffness: 180, damping: 20 });
  const ry = useSpring(useTransform(px, [-0.5, 0.5], [-5, 5]), { stiffness: 180, damping: 20 });
  const a = accent[project.accent];
  const host = project.repo.replace("https://", "");

  return (
    <motion.article
      aria-labelledby={`${project.slug}-title`}
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1200 }}
    >
      <motion.div
        className="card overflow-hidden p-3 sm:p-5"
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        onPointerMove={(e) => {
          if (reduce || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width - 0.5);
          py.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => {
          px.set(0);
          py.set(0);
        }}
      >
        {/* playful browser window */}
        <div className="overflow-hidden rounded-2xl border-[2.5px] border-ink bg-cream">
          <div className={`flex items-center gap-2 border-b-[2.5px] border-ink px-3 py-2 ${a.soft}`}>
            <span className="h-3.5 w-3.5 rounded-full border-2 border-ink bg-coral" />
            <span className="h-3.5 w-3.5 rounded-full border-2 border-ink bg-sun" />
            <span className="h-3.5 w-3.5 rounded-full border-2 border-ink bg-mint" />
            <span className="ml-2 min-w-0 flex-1 truncate rounded-full border-2 border-ink bg-white px-3 py-0.5 text-xs font-medium text-ink-soft sm:text-sm">
              {host}
            </span>
          </div>
          {hasVideo ? (
            <LazyVideo src={project.video.src} poster={project.video.poster} label={`${project.name} demo video`} />
          ) : (
            <div className={`paper flex aspect-video w-full flex-col items-center justify-center gap-3 ${a.soft}`}>
              <span className="chip bg-white px-4 py-1.5 font-display text-lg font-semibold">Video coming soon</span>
              <span className="text-sm text-ink-soft">{project.name} demo is on its way</span>
            </div>
          )}
        </div>

        <div className="px-1 pb-1 pt-5 sm:px-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 id={`${project.slug}-title`} className="font-display text-3xl font-bold sm:text-4xl">
              <span className={`mr-2 align-middle font-sans text-base font-bold ${a.text}`}>0{index + 1}</span>
              {project.name}
            </h3>
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="chip inline-flex items-center gap-2 bg-ink px-4 py-2 font-semibold text-cream transition-transform hover:-translate-y-0.5"
            >
              <GitHubIcon className="h-4 w-4" /> View on GitHub
              <span className="sr-only">: {project.name}</span>
            </a>
          </div>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-soft sm:text-lg">{project.description}</p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${project.name} tech stack`}>
            {project.stack.map((s) => (
              <li key={s} className={`chip px-3 py-1 text-sm font-semibold ${a.bg} ${project.accent === "cobalt" ? "text-white" : "text-ink"}`}>
                {s}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </motion.article>
  );
}

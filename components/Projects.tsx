import { existsSync } from "node:fs";
import { join } from "node:path";
import { projects } from "@/data/content";
import ProjectCard from "./ProjectCard";
import SectionHeading from "./SectionHeading";

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
      <SectionHeading id="projects-title" kicker="Things I've built" title="Projects" doodle="squiggle" color="#2f5bea" />
      <div className="mt-12 flex flex-col gap-14 sm:gap-20">
        {projects.map((p, i) => (
          // checked at build time: if the web video isn't in /public, show the placeholder
          <ProjectCard key={p.slug} project={p} index={i} hasVideo={existsSync(join(process.cwd(), "public", p.video.src))} />
        ))}
      </div>
    </section>
  );
}

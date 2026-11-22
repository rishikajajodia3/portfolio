import { site } from "@/data/content";
import Character from "./Character";
import ScrambleText from "./ScrambleText";
import MagneticButton from "./MagneticButton";
import Doodle from "./Doodle";
import { GitHubIcon, LinkedInIcon, MailIcon, ResumeIcon } from "./Icons";

const btn =
  "card inline-flex items-center gap-2 px-5 py-3 font-display text-lg font-semibold transition-shadow hover:shadow-chunky-lg active:translate-x-1 active:translate-y-1 active:shadow-chunky-sm";

export default function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-16 pt-10 sm:px-6 md:grid-cols-[1.1fr_1fr] md:pt-16 lg:pb-24">
        <div className="relative order-2 md:order-1">
          <p className="chip mb-5 inline-block bg-white px-4 py-1.5 text-sm font-semibold">Hi, I&apos;m</p>
          <h1 id="hero-title" className="font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            <ScrambleText text={site.name} />
          </h1>
          <Doodle kind="underline" color="#ff6b57" className="-mt-1 w-56 sm:w-72" />
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl">{site.tagline}</p>

          <div className="mt-8 flex flex-wrap gap-3 sm:gap-4">
            <MagneticButton href={site.links.github} target="_blank" rel="noopener noreferrer" className={`${btn} bg-ink text-cream`}>
              <GitHubIcon className="h-5 w-5" /> GitHub
            </MagneticButton>
            <MagneticButton href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className={`${btn} bg-cobalt text-white`}>
              <LinkedInIcon className="h-5 w-5" /> LinkedIn
            </MagneticButton>
            <MagneticButton href={site.links.resume} target="_blank" rel="noopener" className={`${btn} bg-sun`}>
              <ResumeIcon className="h-5 w-5" /> Resume
            </MagneticButton>
            <MagneticButton href={`mailto:${site.email}`} className={`${btn} bg-coral`}>
              <MailIcon className="h-5 w-5" /> Email
            </MagneticButton>
          </div>
          <Doodle kind="star" color="#ffc93c" strokeWidth={4} className="absolute -top-10 left-40 hidden w-10 sm:block" />
        </div>

        <div className="relative order-1 mx-auto w-full max-w-[300px] sm:max-w-[380px] md:order-2 md:max-w-[460px]">
          <div aria-hidden="true" className="absolute inset-[8%] -z-0 rounded-full bg-sun/50 blur-0" />
          <div aria-hidden="true" className="absolute right-[2%] top-[6%] h-16 w-16 rounded-full border-[2.5px] border-ink bg-coral" />
          <div aria-hidden="true" className="absolute bottom-[14%] left-[0%] h-10 w-10 rotate-12 rounded-xl border-[2.5px] border-ink bg-cobalt" />
          <Doodle kind="sparkle" color="#2f5bea" className="absolute left-[6%] top-[4%] w-10" />
          <Doodle kind="loop" color="#1f1a17" strokeWidth={3} className="absolute -right-2 bottom-[4%] w-24" />
          <Character variant="hero" watchId="projects" className="relative" />
        </div>
      </div>
      <a href="#projects" className="mx-auto mb-6 flex w-fit items-center gap-2 font-display font-semibold text-ink-soft hover:text-ink">
        See what I&apos;ve built
        <Doodle kind="arrow" color="#ff6b57" className="w-10 rotate-[70deg]" />
      </a>
    </section>
  );
}

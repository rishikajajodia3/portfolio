import { site } from "@/data/content";
import Character from "./Character";
import Doodle from "./Doodle";
import MagneticButton from "./MagneticButton";
import { GitHubIcon, LinkedInIcon, MailIcon, ResumeIcon } from "./Icons";

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="mx-auto max-w-5xl px-4 pb-16 pt-20 sm:px-6">
      <div className="card relative grid items-center gap-6 overflow-visible bg-sun/40 p-6 sm:p-10 md:grid-cols-[1fr_220px]">
        <div>
          <p className="font-display text-lg font-semibold text-coral-deep">Let&apos;s talk</p>
          <h2 id="contact-title" className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Thanks for stopping by!
          </h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-soft">{site.contactLine}</p>
          <MagneticButton
            href={`mailto:${site.email}`}
            className="card mt-6 inline-flex max-w-full items-center gap-2 bg-coral px-5 py-3 font-display text-lg font-semibold transition-shadow hover:shadow-chunky-lg sm:text-xl"
          >
            <MailIcon className="h-5 w-5 shrink-0" /> <span className="truncate">{site.email}</span>
          </MagneticButton>
          <ul className="mt-6 flex flex-wrap gap-3" aria-label="Elsewhere">
            <li>
              <a href={site.links.github} target="_blank" rel="noopener noreferrer" className="chip inline-flex items-center gap-2 bg-white px-4 py-2 font-semibold hover:bg-ink hover:text-cream">
                <GitHubIcon className="h-4 w-4" /> GitHub
              </a>
            </li>
            <li>
              <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className="chip inline-flex items-center gap-2 bg-white px-4 py-2 font-semibold hover:bg-cobalt hover:text-white">
                <LinkedInIcon className="h-4 w-4" /> LinkedIn
              </a>
            </li>
            <li>
              <a href={site.links.resume} target="_blank" rel="noopener" className="chip inline-flex items-center gap-2 bg-white px-4 py-2 font-semibold hover:bg-sun">
                <ResumeIcon className="h-4 w-4" /> Resume
              </a>
            </li>
          </ul>
        </div>
        <div className="relative mx-auto w-44 sm:w-52">
          <Doodle kind="sparkle" color="#2f5bea" className="absolute -left-6 top-0 w-8" />
          <Character variant="goodbye" />
          <p className="mt-1 text-center font-display font-semibold text-ink-soft" aria-hidden="true">bye for now!</p>
        </div>
        <Doodle kind="star" color="#ff6b57" className="absolute -right-4 -top-6 w-12" />
      </div>
      <footer className="mt-12 text-center text-sm text-ink-soft">
        © {new Date().getFullYear()} {site.name}
      </footer>
    </section>
  );
}

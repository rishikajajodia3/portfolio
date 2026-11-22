const items = [
  { href: "#projects", label: "Projects" },
  { href: "#experience", label: "Experience" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

export default function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink/10 bg-cream/85 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <a href="#top" className="chip bg-sun px-3 py-1 font-display text-lg font-bold">
          RJ<span className="text-coral-deep">.</span>
        </a>
        <ul className="flex gap-1 text-sm font-semibold sm:gap-2 sm:text-base">
          {items.map((i) => (
            <li key={i.href}>
              <a href={i.href} className="rounded-full px-2 py-1.5 transition-colors hover:bg-ink hover:text-cream sm:px-3">
                {i.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

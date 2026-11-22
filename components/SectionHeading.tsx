import Doodle from "./Doodle";

export default function SectionHeading({
  id,
  kicker,
  title,
  doodle,
  color,
}: {
  id: string;
  kicker: string;
  title: string;
  doodle: "squiggle" | "underline" | "loop";
  color: string;
}) {
  return (
    <div className="relative">
      <p className="font-display text-lg font-semibold text-coral-deep">{kicker}</p>
      <h2 id={id} className="font-display text-5xl font-bold tracking-tight sm:text-6xl">
        {title}
      </h2>
      <Doodle kind={doodle} color={color} className="mt-1 w-40" />
    </div>
  );
}

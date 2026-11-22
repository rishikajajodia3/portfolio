"use client";

import { useEffect, useRef } from "react";
import Matter from "matter-js";
import { skills } from "@/data/content";
import { skillColor } from "./skillColors";


/** Stickers fall in with matter.js and can be dragged around. The DOM stays the source of text (accessible). */
export default function SkillsPhysics() {
  const boxRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const { Engine, Runner, Bodies, Composite, Mouse, MouseConstraint, Body, Events } = Matter;
    const engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.0012 } });
    const W = box.clientWidth;
    const H = box.clientHeight;
    const wall = { isStatic: true, render: { visible: false } };
    Composite.add(engine.world, [
      Bodies.rectangle(W / 2, H + 30, W * 2, 60, wall),
      Bodies.rectangle(-30, H / 2, 60, H * 4, wall),
      Bodies.rectangle(W + 30, H / 2, 60, H * 4, wall),
    ]);

    const els = itemRefs.current.filter(Boolean) as HTMLLIElement[];
    const bodies = els.map((el, i) => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const x = 60 + Math.random() * (W - 120);
      const y = -80 - i * 45 - Math.random() * 40; // staggered drop from above
      const b = Bodies.rectangle(x, y, w, h, {
        chamfer: { radius: h / 2 },
        restitution: 0.35,
        friction: 0.3,
        frictionAir: 0.012,
        angle: (Math.random() - 0.5) * 0.6,
      });
      Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.06);
      return { b, el, w, h };
    });
    Composite.add(engine.world, bodies.map((x) => x.b));

    const mouse = Mouse.create(box);
    // let the page scroll normally over the stickers
    const m = mouse as unknown as { mousewheel: EventListener };
    box.removeEventListener("wheel", m.mousewheel);
    box.removeEventListener("mousewheel", m.mousewheel);
    box.removeEventListener("DOMMouseScroll", m.mousewheel);
    const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.18, damping: 0.1 } });
    Composite.add(engine.world, mc);
    Events.on(mc, "startdrag", () => box.classList.add("cursor-grabbing"));
    Events.on(mc, "enddrag", () => box.classList.remove("cursor-grabbing"));

    const runner = Runner.create();
    let raf = 0;
    const draw = () => {
      for (const { b, el, w, h } of bodies) {
        // keep anything flung out of the box from getting lost
        if (b.position.y > H + 200) Body.setPosition(b, { x: W / 2, y: -60 });
        el.style.transform = `translate3d(${b.position.x - w / 2}px, ${b.position.y - h / 2}px, 0) rotate(${b.angle}rad)`;
      }
      raf = requestAnimationFrame(draw);
    };

    let running = false;
    const play = () => {
      if (running) return;
      running = true;
      Runner.run(runner, engine);
      raf = requestAnimationFrame(draw);
    };
    const pause = () => {
      running = false;
      Runner.stop(runner);
      cancelAnimationFrame(raf);
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()), { threshold: 0.1 });
    io.observe(box);

    return () => {
      io.disconnect();
      pause();
      Mouse.clearSourceEvents(mouse);
      Composite.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, []);

  let n = 0;
  return (
    <div className="mt-10">
      <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-ink-soft" aria-label="Skill groups">
        {skills.map((g) => (
          <li key={g.name} className="flex items-center gap-2">
            <span aria-hidden="true" className={`h-3.5 w-3.5 rounded-full border-2 border-ink ${skillColor[g.color].split(" ")[0]}`} />
            {g.name}
          </li>
        ))}
      </ul>
      <div
        ref={boxRef}
        data-cursor="grow"
        className="card paper relative h-[400px] cursor-grab touch-none select-none overflow-hidden bg-cream-deep/40"
      >
        <p className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 font-display text-lg font-semibold text-ink/30">
          psst, drag the stickers around
        </p>
        <ul aria-label="Skills">
          {skills.map((g) =>
            g.items.map((s) => {
              const i = n++;
              return (
                <li
                  key={`${g.name}-${s}`}
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  className={`chip absolute left-0 top-0 whitespace-nowrap px-4 py-2 font-display text-lg font-semibold will-change-transform ${skillColor[g.color]}`}
                  style={{ transform: "translate3d(-999px,-999px,0)" }}
                >
                  {s}
                  <span className="sr-only"> ({g.name})</span>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}

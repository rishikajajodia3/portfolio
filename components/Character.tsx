"use client";

import { useEffect, useId, useRef } from "react";
import { character as C } from "@/data/content";

type Props = {
  /** "hero" types and reacts to scroll; "goodbye" waves when it scrolls into view. */
  variant?: "hero" | "goodbye";
  className?: string;
  /** id of the section the hero character glances down at */
  watchId?: string;
};

const OUTLINE = "#3a2620";
const VB = { x: 64, y: 58, w: 272, h: 320 };

// Shoulder / elbow pivots (character's left arm = viewer's right). The right
// arm is the same drawing mirrored around x = 200.
const SHOULDER = { x: 269, y: 284 };
const ELBOW = { x: 286, y: 332 };
// the keyboard faces her, so the forearms reach in behind the lid and the hands stay hidden while typing
const WRIST = { x: 236, y: 348 };

// Wave pose as rotations from the resting arm: upper arm ends ~38° above horizontal,
// forearm ends pointing up and slightly toward the head.
const dirDeg = (x: number, y: number) => (Math.atan2(y, x) * 180) / Math.PI;
const WAVE_UPPER = -38 - dirDeg(ELBOW.x - SHOULDER.x, ELBOW.y - SHOULDER.y);
const WAVE_FORE = -100 - dirDeg(WRIST.x - ELBOW.x, WRIST.y - ELBOW.y) - WAVE_UPPER;

const SYMBOLS = ["</>", "{ }", "=>", ";", "( )", "#"];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export type ArmRig = {
  upper: SVGGElement | null;
  fore: SVGGElement | null;
  wrist: SVGGElement | null;
  typeHand: SVGGElement | null;
  openHand: SVGGElement | null;
  fingers: (SVGGElement | null)[];
};
/** Finds an arm's animated parts (tagged with data-rig) inside the given arm group. */
const findRig = (root: Element | null): ArmRig => {
  const q = (n: string) => root?.querySelector<SVGGElement>(`[data-rig="${n}"]`) ?? null;
  return {
    upper: q("upper"),
    fore: q("fore"),
    wrist: q("wrist"),
    typeHand: q("type"),
    openHand: q("open"),
    fingers: [0, 1, 2, 3].map((i) => q(`finger-${i}`)),
  };
};

const W = WRIST;
/** A finger / thumb as an outlined capsule from (x1,y1) to (x2,y2). */
function Digit({ x1, y1, x2, y2, w }: { x1: number; y1: number; x2: number; y2: number; w: number }) {
  const d = `M${x1} ${y1} L${x2} ${y2}`;
  return (
    <>
      <path d={d} stroke={OUTLINE} strokeWidth={w + 3.2} strokeLinecap="round" />
      <path d={d} stroke={C.skin} strokeWidth={w} strokeLinecap="round" />
    </>
  );
}

// Forearm direction and the rotation that turns "straight down" into it.
const FORE = { x: W.x - ELBOW.x, y: W.y - ELBOW.y };
const FORE_LEN = Math.hypot(FORE.x, FORE.y);
const FORE_DIR = { x: FORE.x / FORE_LEN, y: FORE.y / FORE_LEN };
const FORE_ANGLE = (Math.atan2(-FORE.x, FORE.y) * 180) / Math.PI;
const SLEEVE_END = { x: W.x - FORE_DIR.x * 7, y: W.y - FORE_DIR.y * 7 };
const SHADE_N = { x: -FORE_DIR.y * 6, y: FORE_DIR.x * 6 }; // offset toward the underside of the forearm

// Typing hand, palm down on the keys, drawn pointing straight down from the wrist and then
// rotated so the fingers point in toward the keyboard. Each finger can press a key on its own.
const TYPE_FINGERS = [
  { x: -6.6, len: 4.6 },
  { x: -2.2, len: 6 },
  { x: 2.2, len: 5.6 },
  { x: 6.4, len: 4.2 },
];
const TYPE_HAND = `rotate(${FORE_ANGLE * 0.72} ${W.x} ${W.y - 6}) translate(${W.x} ${W.y - 6}) scale(1.3) translate(${-W.x} ${-(W.y - 6)})`;
// Open waving hand (palm to the viewer) authored fingers-up around (0,0), then turned to
// continue the forearm. Once the arm is raised the fingers point up and the thumb toward the face.
const OPEN_HAND = `translate(${W.x} ${W.y}) rotate(${FORE_ANGLE}) translate(0 13) rotate(180) scale(1.45)`;
const OPEN_PATH =
  "M-6 10 C-8.5 6 -9.2 2 -8.6 -2 L-8.8 -10 C-8.8 -13.6 -4.9 -13.6 -4.9 -10 L-4.6 -4.2 " +
  "L-4.4 -13.2 C-4.4 -17 0.2 -17 0.2 -13.2 L0.2 -4.4 " +
  "L0.6 -12.4 C0.6 -16 4.9 -16 4.9 -12.4 L4.8 -4 " +
  "L5.3 -9.4 C5.3 -12.6 8.9 -12.6 8.9 -9.4 L8.7 -1 C8.8 4 7.2 8 5.6 10 Z";

/** One arm, drawn reaching down to the keyboard. Rotations are applied by the engine. */
function Arm({ side, canWave }: { side: "l" | "r"; canWave?: boolean }) {
  return (
    <g id={`arm-${side}`} data-arm={side} transform={side === "r" ? "matrix(-1 0 0 1 400 0)" : undefined}>
      <g data-rig="upper" data-part="upper-arm">
        {/* upper arm sleeve: outline underlay, fill, shading */}
        <path d={`M${SHOULDER.x} ${SHOULDER.y} L${ELBOW.x} ${ELBOW.y}`} stroke={OUTLINE} strokeWidth={29} strokeLinecap="round" />
        <path d={`M${SHOULDER.x} ${SHOULDER.y} L${ELBOW.x} ${ELBOW.y}`} stroke={C.top} strokeWidth={25} strokeLinecap="round" />
        <path d={`M${SHOULDER.x + 7} ${SHOULDER.y + 6} L${ELBOW.x + 6} ${ELBOW.y - 2}`} stroke={C.topShade} strokeWidth={7} strokeLinecap="round" opacity={0.7} />
        <g data-rig="fore" data-part="forearm">
          {/* hand sits behind the cuff so the wrist tucks into the sleeve */}
          <g data-rig="wrist" data-part="hand">
            <g data-rig="type" transform={TYPE_HAND}>
              {TYPE_FINGERS.map((fg, i) => (
                <g key={i} data-rig={`finger-${i}`}>
                  <Digit x1={W.x + fg.x} y1={W.y + 4} x2={W.x + fg.x} y2={W.y + 8 + fg.len} w={4.3} />
                </g>
              ))}
              {/* thumb tucked along the inner side */}
              <Digit x1={W.x - 7} y1={W.y} x2={W.x - 11} y2={W.y + 7} w={4.6} />
              {/* back of the hand */}
              <path
                d={`M${W.x - 9.5} ${W.y - 5} C${W.x - 11} ${W.y + 3} ${W.x - 10} ${W.y + 9} ${W.x - 6} ${W.y + 10} L${W.x + 6} ${W.y + 10} C${W.x + 10} ${W.y + 9} ${W.x + 11} ${W.y + 3} ${W.x + 9.5} ${W.y - 5} Z`}
                fill={C.skin}
                stroke={OUTLINE}
                strokeWidth={2}
                strokeLinejoin="round"
              />
              <path d={`M${W.x + 4} ${W.y + 1} C${W.x + 7} ${W.y + 4} ${W.x + 7} ${W.y + 7} ${W.x + 5} ${W.y + 9}`} stroke={C.skinShade} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.8} />
              <path d={`M${W.x - 5} ${W.y + 7.5} Q${W.x} ${W.y + 9} ${W.x + 5} ${W.y + 7.5}`} stroke={C.skinShade} strokeWidth={1.3} strokeLinecap="round" fill="none" />
            </g>
            {canWave && (
              <g data-rig="open" opacity={0} transform={OPEN_HAND}>
                {/* thumb first so the palm overlaps its base */}
                <path d="M-7 4 C-11 2 -14 -1 -14.5 -4.5 C-15 -7.5 -11.5 -8.5 -10 -6 C-9 -4 -7.5 -2 -6 -1" fill={C.skin} stroke={OUTLINE} strokeWidth={1.8} strokeLinejoin="round" />
                <path d={OPEN_PATH} fill={C.skin} stroke={OUTLINE} strokeWidth={1.8} strokeLinejoin="round" />
                {/* finger separations, palm crease and a soft highlight */}
                <path d="M-4.6 -4.2 L-4.6 -1.5 M0.2 -4.4 L0.3 -1.8 M4.8 -4 L4.8 -1.5" stroke={C.skinShade} strokeWidth={1.1} strokeLinecap="round" />
                <path d="M-5 4 Q0 6.5 5 3" stroke={C.skinShade} strokeWidth={1.3} strokeLinecap="round" fill="none" />
                <ellipse cx={-1.5} cy={2} rx={4} ry={3} fill="#fff" opacity={0.16} />
              </g>
            )}
          </g>
          <path d={`M${ELBOW.x} ${ELBOW.y} L${SLEEVE_END.x} ${SLEEVE_END.y}`} stroke={OUTLINE} strokeWidth={27} strokeLinecap="round" />
          <path d={`M${ELBOW.x} ${ELBOW.y} L${SLEEVE_END.x} ${SLEEVE_END.y}`} stroke={C.top} strokeWidth={23} strokeLinecap="round" />
          <path d={`M${ELBOW.x + SHADE_N.x} ${ELBOW.y + SHADE_N.y} L${SLEEVE_END.x + SHADE_N.x} ${SLEEVE_END.y + SHADE_N.y}`} stroke={C.topShade} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
          {/* ribbed cuff, square to the forearm */}
          <g transform={`rotate(${FORE_ANGLE} ${W.x} ${W.y})`}>
            <rect x={W.x - 11.5} y={W.y - 9} width={23} height={7} rx={3.5} fill={C.topShade} stroke={OUTLINE} strokeWidth={2} />
            <path d={`M${W.x - 6} ${W.y - 8} L${W.x - 6} ${W.y - 3} M${W.x} ${W.y - 8} L${W.x} ${W.y - 3} M${W.x + 6} ${W.y - 8} L${W.x + 6} ${W.y - 3}`} stroke={C.top} strokeWidth={1.2} opacity={0.7} />
          </g>
        </g>
        {/* shoulder cap hides the outline seam where the sleeve meets the body */}
        <circle cx={SHOULDER.x} cy={SHOULDER.y} r={12} fill={C.top} />
      </g>
    </g>
  );
}

function Eye({ cx, flip, groupRef, pupilRef, clipId }: { cx: number; flip?: boolean; groupRef: React.Ref<SVGGElement>; pupilRef: React.Ref<SVGGElement>; clipId: string }) {
  const cy = 170;
  const f = flip ? -1 : 1;
  return (
    <g ref={groupRef}>
      <clipPath id={clipId}>
        <ellipse cx={cx} cy={cy} rx={11.5} ry={12.5} />
      </clipPath>
      <ellipse cx={cx} cy={cy} rx={11.5} ry={12.5} fill="#fffdf9" />
      <g clipPath={`url(#${clipId})`}>
        <g ref={pupilRef}>
          <circle cx={cx} cy={cy + 1} r={8.2} fill={C.iris} />
          <circle cx={cx} cy={cy + 1} r={8.2} fill="none" stroke="#2a170f" strokeWidth={1.2} opacity={0.6} />
          <circle cx={cx} cy={cy + 1} r={4.3} fill="#140b08" />
          <circle cx={cx + 3} cy={cy - 2.5} r={2.5} fill="#fff" />
          <circle cx={cx - 2.6} cy={cy + 4} r={1.1} fill="#fff" opacity={0.85} />
        </g>
        {/* soft lid shadow */}
        <ellipse cx={cx} cy={cy - 13} rx={13} ry={6} fill={C.skinShade} opacity={0.35} />
      </g>
      {/* upper lash line with a little flick */}
      <path
        d={`M${cx - 13 * f} ${cy - 1} Q${cx} ${cy - 17} ${cx + 13 * f} ${cy - 2} M${cx + 12.5 * f} ${cy - 2.5} L${cx + 16.5 * f} ${cy - 6.5}`}
        stroke="#2a170f"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

export default function Character({ variant = "hero", className, watchId }: Props) {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const hairBackRef = useRef<SVGGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const eyeL = useRef<SVGGElement>(null);
  const eyeR = useRef<SVGGElement>(null);
  const pupilL = useRef<SVGGElement>(null);
  const pupilR = useRef<SVGGElement>(null);
  const armsRef = useRef<SVGGElement>(null);
  const smileRef = useRef<SVGGElement>(null);
  const grinRef = useRef<SVGGElement>(null);
  const symbolsRef = useRef<SVGGElement>(null);
  // input flags written by event handlers and read by the animation loop
  const input = useRef({ hovering: false, waveUntil: 0 });

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // static pose

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const mouse = { x: 0, y: 0, at: -1e9 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.at = performance.now();
    };
    if (finePointer) window.addEventListener("pointermove", onMove, { passive: true });

    let visible = false;
    let glance = false;
    let raf = 0;
    let last = performance.now();
    const s = {
      pupil: { x: 0, y: 2 },
      idleLook: { x: 0, y: 2.5, next: 0 },
      nextBlink: performance.now() + 1500,
      blinkStart: -1,
      doubleBlink: false,
      wave: 0,
      glance: 0,
      typing: 1,
      symbols: [] as { el: SVGTextElement; start: number; dur: number; x: number; active: boolean }[],
      nextSymbol: performance.now() + 800,
      nextGoodbye: 0,
      // per hand: when each finger last pressed a key, and when the next key press is due
      keys: [0, 1].map(() => ({ press: [-1e9, -1e9, -1e9, -1e9], next: 0, last: -1 })),
    };

    // Code-symbol pool (hero only)
    const symbolLayer = symbolsRef.current;
    if (variant === "hero" && symbolLayer) {
      const g = symbolLayer;
      for (let i = 0; i < 4; i++) {
        const el = document.createElementNS("http://www.w3.org/2000/svg", "text");
        el.setAttribute("font-family", "ui-monospace, SFMono-Regular, Menlo, monospace");
        el.setAttribute("font-weight", "700");
        el.setAttribute("font-size", "13");
        el.setAttribute("text-anchor", "middle");
        el.setAttribute("opacity", "0");
        g.appendChild(el);
        s.symbols.push({ el, start: 0, dur: 1, x: 200, active: false });
      }
    }

    const set = (el: Element | null, t: string) => el?.setAttribute("transform", t);
    // L = arm on the viewer's left (types only), R = viewer's right (types and waves)
    const armL = findRig(svg.querySelector('[data-arm="r"]'));
    const armR = findRig(svg.querySelector('[data-arm="l"]'));
    const dips = [0, 0];

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const k = (rate: number) => 1 - Math.exp(-dt * rate); // frame-rate independent easing

      // ---- wave state
      if (variant === "goodbye" && now > s.nextGoodbye) {
        input.current.waveUntil = now + 2600;
        s.nextGoodbye = now + 7000;
      }
      const waving = input.current.hovering || now < input.current.waveUntil;
      s.wave += ((waving ? 1 : 0) - s.wave) * k(6);
      s.glance += ((glance && !waving ? 1 : 0) - s.glance) * k(5);
      const typingTarget = variant === "hero" && s.wave < 0.15 && s.glance < 0.5 ? 1 : 0;
      s.typing += (typingTarget - s.typing) * k(8);
      const w = easeInOut(clamp(s.wave, 0, 1));

      // ---- breathing / bobbing
      const breath = Math.sin(t * ((2 * Math.PI) / 3.8));
      set(bodyRef.current, `translate(200 372) scale(1 ${1 + breath * 0.009}) translate(-200 -372)`);
      set(armsRef.current, `translate(0 ${-breath * 0.8})`);
      const headY = -breath * 1.5 + s.glance * 5;
      const headRot = -s.glance * 4 + w * 3 * Math.sin(t * 2.2);
      const headT = `translate(0 ${headY}) rotate(${headRot} 200 236)`;
      set(hairBackRef.current, headT);
      set(headRef.current, headT);

      // ---- pupils: follow cursor (eased), otherwise read the screen
      let tx: number;
      let ty: number;
      if (s.glance > 0.5) {
        tx = -1.5;
        ty = 5.5;
      } else if (now - mouse.at < 2600) {
        const r = svg.getBoundingClientRect();
        const ex = r.left + ((200 - VB.x) / VB.w) * r.width;
        const ey = r.top + ((170 - VB.y) / VB.h) * r.height;
        const dx = mouse.x - ex;
        const dy = mouse.y - ey;
        const d = Math.hypot(dx, dy) || 1;
        const m = Math.min(1, d / 260);
        tx = (dx / d) * 4.2 * m;
        ty = (dy / d) * 3.8 * m;
      } else {
        if (now > s.idleLook.next) {
          s.idleLook.x = variant === "hero" ? (Math.random() - 0.5) * 4 : (Math.random() - 0.5) * 3;
          s.idleLook.y = variant === "hero" ? 2.5 + Math.random() * 1.2 : 0;
          s.idleLook.next = now + 700 + Math.random() * 1600;
        }
        tx = s.idleLook.x;
        ty = s.idleLook.y;
      }
      s.pupil.x += (tx - s.pupil.x) * k(9);
      s.pupil.y += (ty - s.pupil.y) * k(9);
      const pt = `translate(${s.pupil.x} ${s.pupil.y})`;
      set(pupilL.current, pt);
      set(pupilR.current, pt);

      // ---- blink at random intervals (sometimes a double blink)
      let lid = 1;
      if (s.blinkStart < 0 && now > s.nextBlink) s.blinkStart = now;
      if (s.blinkStart >= 0) {
        const p = (now - s.blinkStart) / 150;
        if (p >= 1) {
          s.blinkStart = -1;
          if (!s.doubleBlink && Math.random() < 0.2) {
            s.doubleBlink = true;
            s.nextBlink = now + 90;
          } else {
            s.doubleBlink = false;
            s.nextBlink = now + 2200 + Math.random() * 3800;
          }
        } else lid = 1 - Math.sin(p * Math.PI) * 0.92;
      }
      lid = Math.min(lid, 1 - 0.2 * s.glance); // lids lower a touch when looking down
      set(eyeL.current, `translate(0 170) scale(1 ${lid}) translate(0 -170)`);
      set(eyeR.current, `translate(0 170) scale(1 ${lid}) translate(0 -170)`);

      // ---- mouth
      smileRef.current?.setAttribute("opacity", String(1 - w));
      grinRef.current?.setAttribute("opacity", String(w));

      // ---- arms: finger-by-finger typing in bursts, waving from the shoulder
      const burst = clamp(Math.sin(t * 1.3) * 2 + 1.2, 0, 1) * s.typing;
      const rigs = [armL, armR];
      for (let h = 0; h < 2; h++) {
        const k = s.keys[h];
        if (burst > 0.35 && now > k.next) {
          let fi = Math.floor(Math.random() * 4);
          if (fi === k.last) fi = (fi + 1 + Math.floor(Math.random() * 3)) % 4; // don't hammer one key
          k.press[fi] = now;
          k.last = fi;
          k.next = now + 85 + Math.random() * 150;
        }
        // each press: finger dips ~2.6 units over 130ms; the hand follows a little
        let handDip = 0;
        const rig = rigs[h];
        for (let i = 0; i < 4; i++) {
          const p = (now - k.press[i]) / 130;
          const dip = p >= 0 && p < 1 ? Math.sin(p * Math.PI) : 0;
          handDip = Math.max(handDip, dip);
          set(rig.fingers[i], `translate(0 ${dip * 2.6})`);
        }
        dips[h] = handDip;
      }
      const dipL = dips[0];
      const dipR = dips[1] * (1 - w);
      const driftL = Math.sin(t * 0.8) * 1.4 * s.typing;
      const driftR = Math.sin(t * 0.8 + 2.1) * 1.4 * s.typing * (1 - w);
      // viewer-left arm (mirrored drawing): small forearm sway + hand drifting across the keys
      set(armL.upper, `rotate(${driftL * 0.5} ${SHOULDER.x} ${SHOULDER.y})`);
      set(armL.fore, `rotate(${driftL * 0.8} ${ELBOW.x} ${ELBOW.y}) translate(0 ${dipL * 0.8})`);
      set(armL.wrist, `rotate(${Math.sin(t * 2.3) * 3 * s.typing} ${W.x} ${W.y - 4})`);
      // viewer-right arm: same typing, blended into a wave (shoulder lift, forearm swing, wrist follow-through)
      const swing = Math.sin(t * 11);
      const upperA = WAVE_UPPER * w + driftR * 0.5;
      const foreA = WAVE_FORE * w + swing * 12 * w + driftR * 0.8;
      const wristA = Math.sin(t * 11 - 0.9) * 16 * w + Math.sin(t * 2.3 + 1) * 3 * s.typing * (1 - w);
      set(armR.upper, `rotate(${upperA} ${SHOULDER.x} ${SHOULDER.y})`);
      set(armR.fore, `rotate(${foreA} ${ELBOW.x} ${ELBOW.y}) translate(0 ${dipR * 0.8})`);
      set(armR.wrist, `rotate(${wristA} ${W.x} ${W.y - 4})`);
      // swap the typing hand for an open palm as the arm rises
      const open = clamp((w - 0.35) / 0.3, 0, 1);
      armR.typeHand?.setAttribute("opacity", String(1 - open));
      armR.openHand?.setAttribute("opacity", String(open));

      // ---- code symbols float up from the screen while typing
      if (s.symbols.length) {
        if (now > s.nextSymbol && s.typing > 0.8 && burst > 0.5) {
          const free = s.symbols.find((x) => !x.active);
          if (free) {
            free.active = true;
            free.start = now;
            free.dur = 1700 + Math.random() * 800;
            free.x = 172 + Math.random() * 56;
            free.el.textContent = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
            free.el.setAttribute("fill", Math.random() < 0.5 ? "#2f5bea" : "#ff6b57");
          }
          s.nextSymbol = now + 1100 + Math.random() * 1900;
        }
        for (const sym of s.symbols) {
          if (!sym.active) continue;
          const p = (now - sym.start) / sym.dur;
          if (p >= 1) {
            sym.active = false;
            sym.el.setAttribute("opacity", "0");
            continue;
          }
          const op = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85;
          sym.el.setAttribute("x", String(sym.x + Math.sin(p * Math.PI * 2) * 4));
          sym.el.setAttribute("y", String(272 - p * 56));
          sym.el.setAttribute("opacity", String(op));
        }
      }

      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    };

    const start = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && variant === "goodbye") s.nextGoodbye = performance.now() + 250;
      start();
    });
    io.observe(svg);

    let watchIo: IntersectionObserver | undefined;
    const target = watchId ? document.getElementById(watchId) : null;
    if (target && variant === "hero") {
      watchIo = new IntersectionObserver(
        ([e]) => {
          glance = e.isIntersecting;
        },
        { threshold: 0.08 }
      );
      watchIo.observe(target);
    }

    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      watchIo?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      symbolLayer?.replaceChildren();
    };
  }, [variant, watchId]);

  const faceClip = `face-${uid}`;
  const torsoClip = `torso-${uid}`;
  const lidClip = `lid-${uid}`;

  return (
    <button
      type="button"
      className={`group block w-full rounded-[2rem] bg-transparent p-0 ${className ?? ""}`}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") input.current.hovering = true;
      }}
      onPointerLeave={() => {
        input.current.hovering = false;
      }}
      onClick={() => {
        input.current.waveUntil = performance.now() + 2400;
      }}
    >
      <span className="sr-only">
        {variant === "hero"
          ? "Illustrated Rishika typing on a sticker-covered laptop. Press to wave hello."
          : "Illustrated Rishika waving goodbye. Press to wave again."}
      </span>
      <svg ref={svgRef} viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} className="h-auto w-full overflow-visible" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`bang-${uid}`} x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0" stopColor={C.hairHighlight} />
            <stop offset="0.6" stopColor={C.hair} />
          </linearGradient>
          <clipPath id={faceClip}>
            <path d="M200 104 C238 104 259 132 259 167 C259 202 234 228 200 228 C166 228 141 202 141 167 C141 132 162 104 200 104 Z" />
          </clipPath>
          <clipPath id={torsoClip}>
            <path d="M106 376 C104 324 108 296 128 282 C146 268 164 259 182 253 C188 266 212 266 218 253 C236 259 254 268 272 282 C292 296 296 324 294 376 Z" />
          </clipPath>
          <clipPath id={lidClip}>
            <rect x={150} y={268} width={100} height={86} rx={9} />
          </clipPath>
        </defs>

        {/* desk shadow */}
        <ellipse cx={200} cy={372} rx={128} ry={6} fill="#1f1a17" opacity={0.12} />

        {/* ===== hair-back: falls behind the shoulders ===== */}
        <g id="hair-back" ref={hairBackRef}>
          <path
            d="M200 80 C256 80 285 116 285 168 C285 204 283 232 279 250 C277 260 276 268 279 277 C270 278 265 273 263 267 C260 275 253 279 247 277 L153 277 C147 279 140 275 137 267 C135 273 130 278 121 277 C124 268 123 260 121 250 C117 232 115 204 115 168 C115 116 144 80 200 80 Z"
            fill={C.hair}
            stroke={OUTLINE}
            strokeWidth={2}
          />
          {/* soft depth right beside the neck */}
          <path d="M170 210 Q200 200 230 210 L234 262 L166 262 Z" fill={C.hairShade} opacity={0.6} />
          {/* strands */}
          <g stroke={C.hairHighlight} strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.75}>
            <path d="M122 184 C121 218 123 248 126 270" />
            <path d="M278 184 C279 218 277 248 274 270" />
            <path d="M130 206 C130 234 132 252 138 264" opacity={0.6} />
            <path d="M270 206 C270 234 268 252 262 264" opacity={0.6} />
          </g>
        </g>

        {/* ===== neck ===== */}
        <g id="neck">
          <path d="M184 198 L184 262 Q200 272 216 262 L216 198 Z" fill={C.skin} stroke={OUTLINE} strokeWidth={2} />
          <path d="M185 206 Q200 236 215 206 L215 199 L185 199 Z" fill={C.skinShade} />
        </g>

        {/* ===== body ===== */}
        <g id="body" ref={bodyRef}>
          <path
            d="M106 376 C104 324 108 296 128 282 C146 268 164 259 182 253 C188 266 212 266 218 253 C236 259 254 268 272 282 C292 296 296 324 294 376 Z"
            fill={C.top}
            stroke={OUTLINE}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <g clipPath={`url(#${torsoClip})`}>
            <path d="M98 376 C100 322 106 298 130 280 L150 306 L142 376 Z" fill={C.topShade} opacity={0.8} />
            <path d="M302 376 C300 322 294 298 270 280 L250 306 L258 376 Z" fill={C.topShade} opacity={0.8} />
            <path d="M176 262 C186 276 214 276 224 262" stroke={C.topShade} strokeWidth={5} fill="none" opacity={0.8} />
          </g>
          {/* ribbed collar */}
          <path d="M182 251 C188 264 212 264 218 251" stroke={C.topShade} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>

        {/* ===== head: face, brows, nose, blush, eyes, mouth, hair-front ===== */}
        <g id="head" ref={headRef}>
          <g id="face">
            <path d="M200 104 C238 104 259 132 259 167 C259 202 234 228 200 228 C166 228 141 202 141 167 C141 132 162 104 200 104 Z" fill={C.skinShade} />
            <g clipPath={`url(#${faceClip})`}>
              <ellipse cx={195} cy={160} rx={60} ry={64} fill={C.skin} />
              {/* shadow cast by the bangs */}
              <ellipse cx={200} cy={110} rx={64} ry={22} fill={C.skinShade} opacity={0.55} />
            </g>
            <path d="M200 104 C238 104 259 132 259 167 C259 202 234 228 200 228 C166 228 141 202 141 167 C141 132 162 104 200 104 Z" fill="none" stroke={OUTLINE} strokeWidth={2} />
            {/* brows */}
            <path d="M167 150 Q177 144 188 148" stroke={C.hair} strokeWidth={3.4} strokeLinecap="round" fill="none" />
            <path d="M212 148 Q223 144 233 150" stroke={C.hair} strokeWidth={3.4} strokeLinecap="round" fill="none" />
            {/* blush */}
            <ellipse cx={164} cy={193} rx={12} ry={7} fill="#ff6b57" opacity={0.3} />
            <ellipse cx={236} cy={193} rx={12} ry={7} fill="#ff6b57" opacity={0.3} />
            <g fill="#ff8f7f" opacity={0.6}>
              <circle cx={159} cy={192} r={1.2} />
              <circle cx={164} cy={195} r={1.2} />
              <circle cx={169} cy={192} r={1.2} />
              <circle cx={231} cy={192} r={1.2} />
              <circle cx={236} cy={195} r={1.2} />
              <circle cx={241} cy={192} r={1.2} />
            </g>
            {/* nose */}
            <path d="M200 179 Q196 189 202 191" stroke={C.skinShade} strokeWidth={2.6} strokeLinecap="round" fill="none" />
          </g>

          <g id="eyes">
            <Eye cx={178} groupRef={eyeL} pupilRef={pupilL} clipId={`eyeL-${uid}`} flip />
            <Eye cx={222} groupRef={eyeR} pupilRef={pupilR} clipId={`eyeR-${uid}`} />
            {C.glasses && (
              <g stroke={OUTLINE} strokeWidth={2.6} fill="none">
                <circle cx={178} cy={170} r={17} />
                <circle cx={222} cy={170} r={17} />
                <path d="M195 168 Q200 164 205 168" />
              </g>
            )}
          </g>

          <g id="mouth">
            <g ref={smileRef}>
              <path d="M190 203 Q200 212 210 203" stroke="#7a2e24" strokeWidth={3} strokeLinecap="round" fill="none" />
            </g>
            <g ref={grinRef} opacity={0}>
              <path d="M187 201 Q200 219 213 201 Q200 205 187 201 Z" fill="#7a2e24" stroke="#7a2e24" strokeWidth={2} strokeLinejoin="round" />
              <path d="M193 209 Q200 205 207 209 Q200 215 193 209 Z" fill="#ff8f7f" />
            </g>
          </g>

          {/* hair-front: crown, side locks and fluffy curtain bangs parted in the middle */}
          <g id="hair-front">
            {[false, true].map((mirror) => (
              <g key={String(mirror)} transform={mirror ? "matrix(-1 0 0 1 400 0)" : undefined}>
                {/* crown + side lock that frames the face */}
                <path
                  d="M201 93 C166 89 137 109 131 145 C126 178 129 212 135 242 C137 252 147 255 152 247 C148 228 146 210 147 194 L150 152 C160 126 180 108 201 104 Z"
                  fill={C.hair}
                  stroke={OUTLINE}
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
                {/* curtain bang lobe sweeping out to the cheekbone */}
                <path
                  d="M201 103 C194 110 184 121 176 135 C167 150 161 165 158 179 C156 190 152 199 144 206 C137 202 132 192 130 180 C126 155 132 129 150 113 C165 100 186 96 201 103 Z"
                  fill={`url(#bang-${uid})`}
                  stroke={OUTLINE}
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
                {/* bang underside shade */}
                <path d="M197 108 C188 117 178 128 171 141 C164 155 160 169 157 184" stroke={C.hairShade} strokeWidth={3.2} strokeLinecap="round" fill="none" />
                {/* strands */}
                <g stroke={C.hairShade} strokeWidth={1.6} strokeLinecap="round" fill="none">
                  <path d="M191 107 C177 118 165 134 158 156" />
                  <path d="M180 106 C164 117 152 134 146 158" />
                  <path d="M150 164 C149 180 147 193 142 202" />
                  <path d="M139 158 C136 188 138 218 143 244" />
                </g>
                {/* highlights */}
                <g stroke={C.hairHighlight} strokeLinecap="round" fill="none">
                  <path d="M156 106 C168 97 184 94 196 95" strokeWidth={4} />
                  <path d="M186 106 C170 114 157 128 149 146" strokeWidth={3.4} opacity={0.9} />
                  <path d="M135 168 C133 190 134 212 138 230" strokeWidth={2} opacity={0.8} />
                </g>
              </g>
            ))}
            {/* centre part */}
            <path d="M200 92 L200 105" stroke={C.hairShade} strokeWidth={2.4} strokeLinecap="round" />
          </g>
        </g>

        {/* ===== floating code symbols (behind the lid) ===== */}
        <g ref={symbolsRef} aria-hidden="true" />

        {/* ===== arms: rotate from the shoulders; hands reach behind the lid to the keyboard ===== */}
        <g id="arms" ref={armsRef}>
          <Arm side="r" />
          <Arm side="l" canWave />
        </g>

        {/* ===== laptop (back of the lid faces us) ===== */}
        <g id="laptop">
          <rect x={150} y={268} width={100} height={86} rx={9} fill="#e9edf4" stroke={OUTLINE} strokeWidth={2.2} />
          <g clipPath={`url(#${lidClip})`}>
            <path d="M150 268 L196 268 L150 330 Z" fill="#ffffff" opacity={0.55} />
            <rect x={150} y={346} width={100} height={8} fill="#cfd5e0" />
          </g>
          {/* stickers */}
          <g stroke={OUTLINE} strokeWidth={1.6} strokeLinejoin="round">
            <path d="M172 281 l3.4 6.9 7.6 1.1 -5.5 5.4 1.3 7.6 -6.8 -3.6 -6.8 3.6 1.3 -7.6 -5.5 -5.4 7.6 -1.1 Z" fill="#ff6b57" />
            <circle cx={226} cy={296} r={12} fill="#2f5bea" />
            <g transform="rotate(-8 190 330)">
              <rect x={172} y={321} width={36} height={18} rx={6} fill="#ffc93c" />
            </g>
            <path d="M231 330 c-3 -5 -11 -3 -9 3 c1 4 9 9 9 9 s8 -5 9 -9 c2 -6 -6 -8 -9 -3 Z" fill="#7ed6b2" />
          </g>
          <text x={226} y={300} textAnchor="middle" fontSize={10} fontWeight={800} fill="#fff" fontFamily="ui-monospace, monospace">
            {"</>"}
          </text>
          <text x={190} y={334} textAnchor="middle" fontSize={11} fontWeight={800} fill="#1f1a17" transform="rotate(-8 190 330)" fontFamily="var(--font-fredoka), sans-serif">
            hi!
          </text>
          {/* base: only its front edge shows; the keyboard is on her side of the lid */}
          <path d="M112 352 L288 352 Q295 352 295 358 L294 362 Q293 368 286 368 L114 368 Q107 368 106 362 L105 358 Q105 352 112 352 Z" fill="#c9d0dc" stroke={OUTLINE} strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M108 360 L292 360" stroke="#aeb6c4" strokeWidth={2} />
          <rect x={186} y={363} width={28} height={2.2} rx={1.1} fill="#8b94a5" />
        </g>

      </svg>
    </button>
  );
}

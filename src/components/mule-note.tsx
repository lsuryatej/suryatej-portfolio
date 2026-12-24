"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type RefObject } from "react";
import { Portrait, type Animal } from "@/lib/portrait";

/** Scores and losses are from the project's own results table, on towns no detective trained on. */
const DETECTIVES: { name: string; animal: Animal; what: string; lost: number; paper: string; second: string }[] = [
  { name: "The Rulebook", animal: "owl", what: "five hand-written rules", lost: 5791, paper: "#f7e3a6", second: "#ee8b6f" },
  { name: "The Clerk", animal: "heron", what: "boosted trees that also look at the neighbours", lost: 3448, paper: "#bfe0d2", second: "#4fae93" },
  { name: "The Hound", animal: "hound", what: "a graph neural network", lost: 3028, paper: "#f4c8bd", second: "#ee7f68" },
];
const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;

export interface NoteHandle {
  /** Turns the note: 0, 1 and 2 are the three detectives, anything between is mid-turn. */
  turn(v: number): void;
  /** Hands the note back to its buttons. */
  rest(): void;
  turning: boolean;
}

export default function MuleNote({ handle, onPick }: { handle?: RefObject<NoteHandle | null>; onPick?: (i: number) => boolean }) {
  const [who, setWho] = useState(2);
  const [said, setSaid] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const note = useRef<HTMLDivElement>(null);
  const sum = useRef<HTMLParagraphElement>(null);
  const bar = useRef<HTMLElement>(null);
  const face = useRef<Portrait | null>(null);
  const lost = useRef(DETECTIVES[2].lost);
  const raf = useRef(0);
  const d = DETECTIVES[who];

  const count = useCallback((n: number) => {
    lost.current = n;
    sum.current!.textContent = pounds(Math.round(n));
    bar.current!.style.transform = `scaleX(${n / 10000})`;
  }, []);
  const pick = (i: number) => {
    setSaid(`${pounds(DETECTIVES[i].lost)} still got past ${DETECTIVES[i].name}.`);
    if (onPick?.(i)) return;
    setWho(i);
    cancelAnimationFrame(raf.current);
    const from = lost.current, long = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 600;
    let t0 = 0;
    const run = (t: number) => { t0 ||= t; const u = Math.min(Math.max((t - t0) / long, 0), 1); count(from + (DETECTIVES[i].lost - from) * (1 - (1 - u) ** 4)); if (u < 1) raf.current = requestAnimationFrame(run); };
    raf.current = requestAnimationFrame(run);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useImperativeHandle(handle, () => {
    const me: NoteHandle = {
      turning: false,
      turn(v) {
        me.turning = true;
        const i = Math.min(Math.floor(v), 1), f = v - i, over = f > 0.5;
        setWho(over ? i + 1 : i);
        note.current!.style.transform = f === 0 || f === 1 ? "" : `rotateY(${(over ? f - 1 : f) * 180}deg)`;
        count(DETECTIVES[i].lost + (DETECTIVES[i + 1].lost - DETECTIVES[i].lost) * f);
      },
      rest() { me.turning = false; note.current?.style.removeProperty("transform"); setWho(2); count(DETECTIVES[2].lost); },
    };
    return me;
  }, [count]);

  useEffect(() => {
    const el = canvas.current!;
    const { animal, second } = DETECTIVES[2];
    let p: Portrait;
    try { p = face.current = new Portrait(el, animal, { ink: "#15305f", second, third: "#f2c53d", paper: "#fdfaf0" }); } catch { return; }
    let raf = 0, seen = false;
    const aim = [0, 0];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      p.look = [p.look[0] + (aim[0] - p.look[0]) * 0.14, p.look[1] + (aim[1] - p.look[1]) * 0.14];
      p.draw();
      raf = seen && Math.hypot(aim[0] - p.look[0], aim[1] - p.look[1]) > 0.004 ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (seen && !raf) raf = requestAnimationFrame(tick); };
    const move = (e: PointerEvent) => {
      if (!seen || still) return;
      const b = el.getBoundingClientRect();
      aim[0] = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / (innerWidth / 2)));
      aim[1] = Math.max(-1, Math.min(1, -(e.clientY - b.top - b.height / 2) / (innerHeight / 2)));
      wake();
    };
    const near = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { p.draw(); wake(); } }, { rootMargin: "200px" });
    const size = new ResizeObserver(() => p.draw());
    near.observe(el); size.observe(el);
    addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); near.disconnect(); size.disconnect(); removeEventListener("pointermove", move); face.current = null; };
  }, []);

  useEffect(() => {
    const p = face.current;
    if (!p) return;
    p.animal = d.animal;
    p.inks = { ...p.inks, second: d.second };
    p.draw();
  }, [d]);

  return (
    <div className="mule-note">
      <div className="note" ref={note} style={{ "--paper": d.paper, "--second": d.second } as React.CSSProperties}>
        <div className="note-words">
          <p className="note-sum" ref={sum}>{pounds(DETECTIVES[2].lost)}</p>
          <p>of £10,000 still got past {d.name}, {d.what}, with the best plan I could find.</p>
        </div>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="note-bar" aria-hidden="true"><i ref={bar} style={{ transform: `scaleX(${DETECTIVES[2].lost / 10000})` }} /></div>
      </div>
      <div className="note-pick" role="group" aria-label="Choose a detective">
        {DETECTIVES.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === who} onClick={() => pick(i)}>{x.name} <span>{pounds(x.lost)}</span></button>
        ))}
      </div>
      <p className="unseen" aria-live="polite">{said}</p>
    </div>
  );
}

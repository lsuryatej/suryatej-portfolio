"use client";

import { useEffect, useRef, useState } from "react";
import { clamp } from "@/lib/stage";

/** PixelCat, cell for cell from the app's own drawing code (CatSprite.swift), on its 32 by 32 grid. */
const INK = "#45362f", LIGHT = "#f7eddb", BASE = "#eddec7", SHADE = "#d9c4ab", PINK = "#f5b0b0", WHITE = "#fdfaf5";
type Cell = [x: number, y: number, w: number, h: number, colour: string];

/** A block with stepped corners, one strip per row. */
const block = (x: number, y: number, w: number, h: number, r: number, c: string): Cell[] =>
  Array.from({ length: h }, (_, row) => { const cut = Math.max(0, r - Math.min(row, h - 1 - row)); return [x + cut, y + row, w - cut * 2, 1, c]; });
const EARS = [[5, 9, 10], [6, 8, 11], [7, 8, 11], [8, 7, 12]];
const ears: Cell[] = [
  ...EARS.flatMap(([y, a, b]): Cell[] => [[a - 1, y - 1, b - a + 3, 3, INK], [30 - b, y - 1, b - a + 3, 3, INK]]),
  ...EARS.flatMap(([y, a, b]): Cell[] => [[a, y, b - a + 1, 1, BASE], [31 - b, y, b - a + 1, 1, BASE]]),
  [9, 7, 1, 2, PINK], [22, 7, 1, 2, PINK],
];
const TAIL = [[22, 27], [24, 26], [25, 24], [26, 22], [26, 20]];
const tail: Cell[] = [...TAIL.map(([x, y]): Cell => [x - 1, y - 1, 3, 3, INK]), ...TAIL.map(([x, y], i): Cell => [x, y, 1, 1, i > 2 ? SHADE : BASE])];
const body: Cell[] = [...block(8, 17, 16, 14, 3, INK), ...block(9, 18, 14, 13, 3, BASE), ...block(12, 22, 8, 8, 2, LIGHT)];
const head: Cell[] = [...block(5, 8, 22, 12, 3, INK), ...block(6, 9, 20, 10, 3, BASE), [11, 9, 10, 1, LIGHT]];
const face: Cell[] = [...block(10, 12, 4, 4, 1, WHITE), ...block(18, 12, 4, 4, 1, WHITE), [15, 16, 2, 1, PINK], [15, 17, 2, 1, INK], [14, 18, 1, 1, INK], [17, 18, 1, 1, INK]];

const draw = (cells: Cell[]) => cells.map(([x, y, w, h, c], i) => <rect key={i} x={x} y={y} width={w} height={h} fill={c} />);

/** Pet it and it shuts its eyes and purrs, as in the app. */
function Sprite({ label }: { label: string }) {
  const [happy, setHappy] = useState(0);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const pet = () => { setHappy((n) => n + 1); clearTimeout(timer.current); timer.current = window.setTimeout(() => setHappy(0), 1600); };
  return (
    <button type="button" className="cat" data-happy={happy > 0 || undefined} aria-label={label} onClick={pet}>
      <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
        <g className="cat-body">
          <g className="cat-tail">{draw(tail)}</g>
          {draw(body)}
          <rect className="cat-paw" x="11" y="29" width="3" height="2" fill={SHADE} />
          <rect className="cat-paw other" x="18" y="29" width="3" height="2" fill={SHADE} />
          {draw(head)}{draw(ears)}{draw(face)}
          <g className="cat-eyes" fill={INK}><rect x="12" y="13" width="2" height="2" /><rect x="20" y="13" width="2" height="2" /></g>
          <g className="cat-shut">{draw([[10, 12, 4, 4, BASE], [18, 12, 4, 4, BASE], [10, 14, 1, 1, INK], [11, 13, 2, 1, INK], [13, 14, 1, 1, INK], [18, 14, 1, 1, INK], [19, 13, 2, 1, INK], [21, 14, 1, 1, INK]])}</g>
        </g>
      </svg>
      <span className="cat-says" role="status">{happy > 0 && <b key={happy}>prrr</b>}</span>
    </button>
  );
}

export default function Cat() {
  return <div className="cat-floor"><Sprite label="Pet PixelCat" /></div>;
}

/** The same cat, out of its section. It stands on the line above whichever row is pointed at, or is mid-screen on a phone. */
export function LooseCat() {
  const spot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = spot.current!, home = el.parentElement!, rows = [...home.querySelectorAll<HTMLElement>(".group li")];
    const still = matchMedia("(prefers-reduced-motion: reduce)"), hover = matchMedia("(hover: hover) and (pointer: fine)");
    let on = -1, raf = 0, jump: Animation | null = null, x = 0, y = 0;
    const place = () => { el.style.transform = `translate(${x}px, ${y}px)`; };
    const go = (i: number, move = true) => {
      if (i < 0) return;
      const h = home.getBoundingClientRect(), r = rows[i].getBoundingClientRect();
      const nx = Math.round(r.right - h.left - el.offsetWidth), ny = Math.round(r.top - h.top - el.offsetHeight);
      if (i === on && nx === x && ny === y) return;
      const now = new DOMMatrix(getComputedStyle(el).transform), first = on < 0;
      jump?.cancel();
      on = i; x = nx; y = ny; place();
      if (!move || still.matches) return;
      const from = first ? { x: nx + 90, y: ny } : { x: now.e, y: now.f }, far = Math.abs(ny - from.y), top = Math.min(ny, from.y) - 14 - Math.min(far * 0.12, 30);
      jump = el.animate([
        { transform: `translate(${from.x}px, ${from.y}px)`, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
        { transform: `translate(${(from.x + nx) / 2}px, ${top}px)`, easing: "cubic-bezier(0.6, 0, 0.8, 0.4)", offset: ny > from.y ? 0.35 : 0.65 },
        { transform: `translate(${nx}px, ${ny}px)` },
      ], { duration: clamp(260 + far * 0.7, 300, 620) });
    };
    const at = (e: Event) => go(rows.findIndex((r) => r.contains(e.target as Node)));
    const seen = () => {
      raf = 0;
      const b = home.getBoundingClientRect();
      if (b.top > innerHeight || b.bottom < 0) return;
      if (hover.matches && on >= 0) return;
      const mid = innerHeight * 0.55;
      let best = 0, near = Infinity;
      rows.forEach((r, i) => { const d = Math.abs(r.getBoundingClientRect().top - mid); if (d < near) { near = d; best = i; } });
      if (rows[0].getBoundingClientRect().top < innerHeight * 0.85) { el.style.visibility = "visible"; go(best); }
    };
    const scroll = () => { raf ||= requestAnimationFrame(seen); };
    const size = new ResizeObserver(() => go(on, false));
    home.addEventListener("pointerover", at); home.addEventListener("focusin", at);
    addEventListener("scroll", scroll, { passive: true }); size.observe(home); scroll();
    return () => { cancelAnimationFrame(raf); jump?.cancel(); size.disconnect(); home.removeEventListener("pointerover", at); home.removeEventListener("focusin", at); removeEventListener("scroll", scroll); };
  }, []);
  return <div className="loose-cat" ref={spot}><Sprite label="Pet the cat" /></div>;
}

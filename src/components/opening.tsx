"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Line, PLACES, START, loadCity, minutesBetween, ringKm, span, type City } from "@/lib/city";
import { personal } from "@/lib/data";
import { Pace, ease, mix, part, useStage, type View } from "@/lib/stage";

const INK = "#06302f";
const BANDS = ["#e2f7f1", "#b4e6de", "#86d2c9"];
const MOVE_MS = 1500;
const HOME = START.indexOf("Charminar");
/** Rubbery: overshoots a little, then settles. */
const spring = (u: number) => (u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(6.5 * u));

const placeXY = Float32Array.from(PLACES.flatMap((p) => [p.x, p.y]));

/** The map, and then the way in: scrolling dives through the red pin, and `children` are on the other side. */
export default function Opening({ children }: { children: React.ReactNode }) {
  const [from, setFrom] = useState(HOME);
  const [byTime, setByTime] = useState(false);
  const [failed, setFailed] = useState(false);
  const [touched, setTouched] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pin = useRef<HTMLButtonElement>(null);
  const map = useRef<{ go(from: number, byTime: boolean): void; nearest(x: number, y: number): number; hint(i: number): void; dive(p: number, view?: View): void } | null>(null);

  const choose = useCallback((o: number, time: boolean) => {
    setFrom(o);
    setByTime(time);
    map.current?.go(o, time);
  }, []);

  useEffect(() => {
    const el = canvas.current!;
    const g = el.getContext("2d")!;
    const pace = new Pace(), iris = track.current!.querySelector<HTMLElement>(".iris")!, inside = track.current!.querySelector<HTMLElement>(".inside")!, words = root.current!.querySelector<HTMLElement>(".opening-words")!, veil = root.current!.querySelector<HTMLElement>(".opening-veil")!;
    const lit = [...inside.querySelectorAll<HTMLElement>(".lit > span")];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let city: City | null = null;
    let origin = HOME;
    let time = 0, timeFrom = 0, timeTo = 0;
    let lines: Float32Array[] = [new Float32Array(0), new Float32Array(0), new Float32Array(0)]; // now, before, after
    let marks = lines;
    let began = 0, raf = 0, hinted = -1;
    let w = 0, h = 0, ax = 0, ay = 0, s = 1, deep = 0, gone = false;

    const draw = () => {
      if (!w) return;
      const face = getComputedStyle(el).fontFamily;
      g.setTransform(el.width / w, 0, 0, el.width / w, 0, 0);
      g.clearRect(0, 0, w, h);
      if (!city) return;
      g.globalAlpha = Math.min(Math.max(time, 0), 1);
      for (const [i, m] of [90, 60, 30].entries()) {
        g.fillStyle = BANDS[2 - i];
        g.beginPath(); g.arc(ax, ay, ringKm(m) * s, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
      const now = lines[0];
      const trace = (kind: Line) => {
        g.beginPath();
        for (const l of city!.lines) {
          if (l.kind !== kind) continue;
          for (let i = l.from; i < l.to; i++) {
            const x = ax + now[i * 2] * s, y = ay - now[i * 2 + 1] * s;
            if (i === l.from) g.moveTo(x, y); else g.lineTo(x, y);
          }
        }
      };
      g.lineJoin = g.lineCap = "round";
      const pen = (kind: Line, colour: string, width: number) => { trace(kind); g.strokeStyle = colour; g.lineWidth = width; g.stroke(); };
      trace(Line.Lake); g.fillStyle = "#1a6f9c"; g.fill();
      pen(Line.River, "#1a6f9c", 2.4);
      pen(Line.Small, "rgba(6,48,47,.3)", 0.7);
      pen(Line.Big, "rgba(6,48,47,.72)", 1.3);
      pen(Line.Metro, "#cf3517", 3.2);

      g.textAlign = "center"; g.textBaseline = "middle";
      const taken: number[][] = [[ax - 48, ay - 26, ax + 48, ay + 26]];
      const write = (text: string, x: number, y: number, font: string, halo: string) => {
        g.font = `${font} ${face}`;
        const half = g.measureText(text).width / 2 + 5;
        const box = [x - half, y - 11, x + half, y + 11];
        if (box[0] < 4 || box[2] > w - 4 || box[1] < (w >= 900 || h > innerHeight * 0.8 ? 58 : 4) || box[3] > h - 4) return;
        if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) return;
        taken.push(box);
        g.strokeStyle = halo; g.lineWidth = 5; g.strokeText(text, x, y);
        g.fillStyle = INK; g.fillText(text, x, y);
      };
      if (time > 0.5) for (const m of [30, 60, 90]) write(m === 90 ? "1 h 30" : span(m).replace("1 h", "1 hour"), ax + ringKm(m) * s * 0.62, ay + ringKm(m) * s * 0.785, "650 13px", BANDS[Math.min(m / 30, 2)]);
      PLACES.forEach((p, i) => {
        if (i === origin) return;
        const x = ax + marks[0][i * 2] * s, y = ay - marks[0][i * 2 + 1] * s;
        g.beginPath(); g.arc(x, y, i === hinted ? 7 : 3, 0, 7); g.fillStyle = i === hinted ? "#cf3517" : INK; g.fill();
        write(timeTo ? `${p.n}  ${span(minutesBetween(origin, i))}` : p.n, x, y - 14, i < START.length ? "700 14px" : "560 13px", "rgba(214,242,236,.92)");
      });
    };

    const step = (t: number) => {
      const u0 = lines[0].length; if (!u0) { raf = 0; return; }
      const u = still ? 1 : Math.min(Math.max((t - began) / MOVE_MS, 0), 1);
      const k = spring(u);
      for (const set of [lines, marks]) for (let i = 0; i < set[0].length; i++) set[0][i] = set[1][i] + (set[2][i] - set[1][i]) * k;
      time = timeFrom + (timeTo - timeFrom) * k;
      root.current?.style.setProperty("--stretch", String(75 + 50 * Math.min(Math.max(time, 0), 1)));
      draw();
      raf = u < 1 ? requestAnimationFrame(step) : 0;
    };
    const go = (o: number, t: boolean) => {
      origin = o; timeFrom = time; timeTo = t ? 1 : 0;
      if (!city) return;
      lines = [lines[0], lines[0].slice(), city.place(o, city.points, t)];
      marks = [marks[0], marks[0].slice(), city.place(o, placeXY, t)];
      began = performance.now();
      if (!raf) raf = requestAnimationFrame(step);
    };
    const fit = () => {
      w = el.clientWidth; h = el.clientHeight;
      const ratio = pace.ratio;
      el.width = Math.round(w * ratio); el.height = Math.round(h * ratio);
      look();
      draw();
    };
    const look = () => {
      // On a phone the map fills the stage, but only its upper part shows until the dive.
      const wide = w >= 900, e = ease(0, 0.5, deep), part = !wide && h > innerHeight * 0.8 ? 0.64 : 1;
      ax = mix(wide ? w * 0.67 : w * 0.5, w * 0.5, e);
      ay = mix(wide ? h * 0.52 : h * part * 0.53, h * 0.5, e);
      s = (Math.min(wide ? w * 0.33 : w * 0.56, h * part * 0.5) / 15) * (1 + 2.6 * ease(0, 0.6, deep));
      pin.current?.style.setProperty("translate", `${ax}px ${ay}px`);
    };
    map.current = {
      go,
      nearest: (x, y) => START.reduce((best, _, i) => {
        const far = (n: number) => Math.hypot(ax + marks[0][n * 2] * s - x, ay - marks[0][n * 2 + 1] * s - y);
        return far(i) < far(best) ? i : best;
      }, 0),
      hint: (i) => { hinted = i; if (!raf) draw(); },
      dive: (p, view) => {
        const was = deep;
        deep = p;
        const away = ease(0, 0.22, p);
        words.style.opacity = String(1 - away); words.style.transform = `translateY(${-90 * away}px)`; words.style.visibility = away === 1 ? "hidden" : "";
        veil.style.opacity = String(1 - ease(0, 0.3, p));
        look();
        // The pin swells to fill the window, and the next section opens inside it.
        const box = el.getBoundingClientRect(), frame = iris.parentElement!.getBoundingClientRect(), x = box.left - frame.left + ax, y = box.top - frame.top + ay;
        const full = Math.hypot(Math.max(x, frame.width - x), Math.max(y, frame.height - y)) + 4;
        const red = ease(0.16, 0.5, p) ** 1.6 * full, hole = ease(0.27, 0.6, p) ** 1.6 * full;
        iris.style.clipPath = `circle(${red}px at ${x}px ${y}px)`; iris.style.visibility = red ? "visible" : "hidden";
        inside.style.clipPath = hole >= full ? "none" : `circle(${hole}px at ${x}px ${y}px)`; inside.style.visibility = hole ? "visible" : "hidden";
        lit.forEach((word, i) => { word.style.opacity = String(mix(0.16, 1, part(i / lit.length, i / lit.length + 0.12, part(0.54, 0.93, p) * 1.12))); });
        if (pin.current) { pin.current.style.opacity = String(1 - ease(0.1, 0.18, p)); pin.current.style.visibility = p > 0.18 ? "hidden" : ""; }
        if (hole >= full && was > 0.62) return;
        if (view && city && was !== p && pace.felt(view.dt)) fit(); else if (!raf) draw();
      },
    };
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    document.fonts.ready.then(() => { if (!raf) draw(); });

    let wait: ReturnType<typeof setTimeout>;
    loadCity().then((c) => {
      if (gone) return;
      city = c;
      lines = [c.place(HOME, c.points, false), lines[1], lines[2]];
      marks = [c.place(HOME, placeXY, false), marks[1], marks[2]];
      draw();
      // The one opening move: the ordinary map, then the same map by time.
      wait = setTimeout(() => choose(HOME, true), still ? 0 : 900);
    }).catch(() => { if (!gone) setFailed(true); });
    return () => { gone = true; clearTimeout(wait); cancelAnimationFrame(raf); watch.disconnect(); map.current = null; };
  }, [choose]);

  useStage(track, (p, view) => map.current?.dive(p, view), () => {
    map.current?.dive(0);
    track.current?.querySelectorAll<HTMLElement>(".iris, .inside, .opening-words, .opening-veil, .lit > span").forEach((e) => e.removeAttribute("style"));
  });

  const spot = (e: React.PointerEvent | React.MouseEvent) => {
    const box = canvas.current!.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top] as const;
  };
  const drag = {
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => { e.currentTarget.setPointerCapture(e.pointerId); setTouched(true); },
    onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const [x, y] = spot(e);
      const b = e.currentTarget;
      const [ax, ay] = b.style.translate.split(" ").map(parseFloat);
      b.style.transform = `translate(${x - ax}px, ${y - (ay || 0)}px) translate(-50%, -50%)`;
      map.current?.hint(map.current.nearest(x, y));
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      const to = map.current?.nearest(...spot(e)) ?? from;
      e.currentTarget.style.transform = "";
      map.current?.hint(-1);
      if (to !== from) choose(to, true);
    },
    onPointerCancel: (e: React.PointerEvent<HTMLButtonElement>) => { e.currentTarget.style.transform = ""; map.current?.hint(-1); },
  };

  return (
    <div className="track dive-track" id="top" ref={track}>
     <div className="stage">
    <section className="opening" ref={root}>
      <div className="opening-map">
        <canvas
          ref={canvas}
          role="img"
          aria-label={`Map of Hyderabad drawn by ${byTime ? "travel time" : "distance"} from ${START[from]}`}
          onClick={(e) => { setTouched(true); const to = map.current?.nearest(...spot(e)); if (to !== undefined) choose(to, true); }}
        />
        <button ref={pin} type="button" className="pin" aria-label={`Starting point: ${START[from]}. Drag to move it, or use the list.`} {...drag}>
          <span>{touched ? START[from] : "Drag me"}</span>
        </button>
        <div className="opening-veil" aria-hidden="true" />
        {failed && <p className="opening-failed">The map did not load. Reload the page to try again.</p>}
      </div>
      <div className="opening-words">
        <h1><span>Suryatej</span> <span>Lalam</span></h1>
        <p className="lead">I build fraud models at {personal.company} in Hyderabad.</p>
        <div className="opening-tools lead">
          <label><span>This is my city from</span>
            <select value={from} onChange={(e) => { setTouched(true); choose(Number(e.target.value), true); }}>
              {START.map((n, i) => <option key={n} value={i}>{n}</option>)}
            </select>
          </label>
          <div className="by"><span id="drawn">drawn by</span>
          <div className="switch" role="group" aria-labelledby="drawn">
            <button type="button" aria-pressed={!byTime} onClick={() => choose(from, false)}>Distance</button>
            <button type="button" aria-pressed={byTime} onClick={() => choose(from, true)}>Time</button>
          </div>
          </div>
        </div>
        <p className="small"><span>Timetabled buses, metro and walking at 9 am on a weekday. </span>Map © OpenStreetMap contributors.</p>
      </div>
    </section>
    <div className="iris" aria-hidden="true" />
    <div className="inside">{children}</div>
     </div>
     <span className="anchor" id="work" />
    </div>
  );
}

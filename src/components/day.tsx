"use client";

import { useEffect, useRef, useState } from "react";
import { Line, PLACES, loadCity, loadDay, ringKm, span } from "@/lib/city";
import hours from "@/lib/hours.json";
import { Pace, clamp, ease, mix, part, useStage, type View } from "@/lib/stage";

const FIRST = 6, STEPS = hours.length;
const HITEC = PLACES.findIndex((p) => p.n === "HITEC City");
const SHOWN = ["HITEC City", "Secunderabad", "Kukatpally", "LB Nagar", "Uppal", "Shamshabad", "Golconda Fort", "Patancheru"].map((n) => PLACES.findIndex((p) => p.n === n));

/** The colour of the sky by hour. Each is red, green, blue. */
const SKY: [number, number[]][] = [
  [6, [248, 200, 168]], [7.5, [246, 206, 128]], [10, [243, 178, 56]], [15, [240, 164, 28]], [17.5, [232, 122, 66]],
  [18.8, [168, 66, 88]], [20, [84, 42, 104]], [21.5, [40, 34, 86]], [23.5, [20, 23, 58]],
];
const sky = (h: number) => {
  let i = 0;
  while (i < SKY.length - 2 && SKY[i + 1][0] < h) i++;
  const t = clamp((h - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]));
  return SKY[i][1].map((v, k) => Math.round(mix(v, SKY[i + 1][1][k], t)));
};
const DARK = [18, 20, 58], LIGHT = [255, 233, 203];
const light = (c: number[]) => { const [r, g, b] = c.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05; };
/** "1 h 5 min", for a sentence. */
const words = (m: number) => (m < 60 || m % 60 === 0 ? span(m) : `${span(m)} min`);
const clockText = (step: number) => { const h = FIRST + step / 2, n = Math.floor(h); return [`${((n + 11) % 12) + 1}:${h % 1 ? "30" : "00"}`, n < 12 ? "am" : "pm"]; };

/** A day of Hyderabad, drawn from the timetable. Scrolling is the clock; without scroll scenes, a slider is. */
export default function Day({ children }: { children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const show = useRef<(step: number, view?: View) => void>(() => {});
  const [step, setStep] = useState(6);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = canvas.current!, stage = el.parentElement!, g = el.getContext("2d")!, pace = new Pace();
    const time = stage.querySelector(".day-time")!, half = stage.querySelector(".day-half")!, trip = stage.querySelector(".day-trip")!;
    const names = Float32Array.from(SHOWN.flatMap((i) => [PLACES[i].x, PLACES[i].y]));
    let now = 6, w = 0, h = 0, grow = 1, gone = false, said = -1;
    let map: { trace(kind: Line, s: number, ax: number, ay: number): Path2D; at(step: number): void; marks: Float32Array } | null = null;

    const draw = () => {
      const c = sky(FIRST + now / 2), dark = light(c) / light(DARK) >= light(LIGHT) / light(c);
      const ink = dark ? DARK : LIGHT, paint = (a: number) => `rgb(${ink.join(" ")} / ${a})`, ground = `rgb(${c.join(" ")})`;
      stage.style.background = ground; stage.style.color = paint(1);
      const near = Math.round(now);
      if (near !== said) {
        said = near;
        const [t, m] = clockText(near);
        time.textContent = t; half.textContent = m; trip.textContent = words(hours[near][HITEC]);
      }
      if (!w || !map) return;
      map.at(now);
      const wide = w >= 900, ax = wide ? w * 0.63 : w * 0.54, ay = wide ? h * 0.54 : h * 0.4;
      const s = (Math.min(wide ? w * 0.36 : w * 0.5, h * 0.56) / 15) * grow;
      g.setTransform(el.width / w, 0, 0, el.width / w, 0, 0);
      g.clearRect(0, 0, w, h);
      for (const m of [90, 60, 30]) { g.beginPath(); g.arc(ax, ay, ringKm(m) * s, 0, 7); g.fillStyle = `rgb(255 255 255 / ${dark ? 0.17 : 0.055})`; g.fill(); }
      g.lineJoin = g.lineCap = "round";
      const pen = (kind: Line, colour: string, width: number) => { g.strokeStyle = colour; g.lineWidth = width; g.stroke(map!.trace(kind, s, ax, ay)); };
      const water = dark ? "rgb(38 92 150 / .85)" : "rgb(92 140 220 / .75)";
      g.fillStyle = water; g.fill(map.trace(Line.Lake, s, ax, ay));
      pen(Line.River, water, 2.4);
      pen(Line.Small, dark ? paint(0.3) : "rgb(255 196 120 / .34)", 0.75);
      pen(Line.Big, dark ? paint(0.75) : "rgb(255 208 140 / .88)", 1.4);
      pen(Line.Metro, dark ? "#b3230c" : "#ff7d55", 3.4);

      // The words need quiet ground.
      const veil = (x0: number, y0: number, x1: number, y1: number) => { const v = g.createLinearGradient(x0, y0, x1, y1); v.addColorStop(0, `rgb(${c.join(" ")} / .96)`); v.addColorStop(0.62, `rgb(${c.join(" ")} / .8)`); v.addColorStop(1, `rgb(${c.join(" ")} / 0)`); g.fillStyle = v; g.fillRect(0, 0, w, h); };
      if (wide) veil(w * 0.04, h * 1.02, w * 0.36, h * 0.42); else veil(0, h * 0.86, 0, h * 0.52);

      const face = getComputedStyle(el).fontFamily;
      g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 5;
      /** Fades things out near the edges and under the words. */
      const seen = (x: number, y: number) => clamp(Math.min(x - 46, w - 46 - x, y - 24, h * (wide ? 1 : 0.6) - 24 - y, wide ? Math.max(x - w * 0.4, h * 0.42 - y) : 99) / 30);
      const tag = (text: string, x: number, y: number, weight: number, sure = false) => {
        const clear = sure ? 1 : seen(x, y);
        if (!clear) return;
        g.globalAlpha = clear;
        g.font = `${weight} ${wide ? 15 : 13.5}px ${face}`; g.strokeStyle = `rgb(${c.join(" ")} / .9)`; g.strokeText(text, x, y); g.fillStyle = paint(1); g.fillText(text, x, y); g.globalAlpha = 1;
      };
      SHOWN.forEach((i, k) => {
        const x = ax + map!.marks[k * 2] * s, y = ay - map!.marks[k * 2 + 1] * s, star = i === HITEC, hot = dark ? "#b3230c" : "#ff7d55";
        const ex = clamp(x, 58, w - 58), ey = clamp(y, wide ? 60 : 70, h - 58), lost = Math.hypot(ex - x, ey - y);
        if (star && lost > 1) {
          // Off the map by now: an arrow points the way.
          const turn = Math.atan2(y - ay, x - ax);
          g.save(); g.globalAlpha = Math.min(lost / 20, 1); g.translate(ex, ey); g.rotate(turn); g.beginPath(); g.moveTo(19, 0); g.lineTo(-7, -11); g.lineTo(-1, 0); g.lineTo(-7, 11); g.closePath(); g.fillStyle = hot; g.fill(); g.restore();
          tag(PLACES[i].n, ex + 4, ey + 27, 750, true);
          return;
        }
        g.globalAlpha = star ? 1 : seen(x, y); g.beginPath(); g.arc(x, y, star ? 7 : 3.5, 0, 7); g.fillStyle = star ? hot : paint(1); g.fill(); g.globalAlpha = 1;
        tag(PLACES[i].n, x, y - (star ? 19 : 14), star ? 750 : 580, star);
      });
      g.beginPath(); g.arc(ax, ay, 9, 0, 7); g.fillStyle = paint(1); g.fill();
      tag("Charminar", ax, ay + 23, 750);
      for (const m of [30, 60, 90]) tag(m === 90 ? "1 h 30" : span(m), ax + ringKm(m) * s * 0.707, ay + ringKm(m) * s * 0.707, 500);
    };
    const fit = () => { w = el.clientWidth; h = el.clientHeight; el.width = Math.round(w * pace.ratio); el.height = Math.round(h * pace.ratio); draw(); };
    show.current = (s, view) => {
      now = s; grow = view ? mix(0.72, 1, ease(0.15, 1.05, view.enter)) : 1;
      if (view && map && pace.felt(view.dt)) fit(); else draw();
    };
    const size = new ResizeObserver(fit);
    size.observe(el);
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      Promise.all([loadCity(), loadDay()]).then(([city, day]) => {
        if (gone) return;
        const move = city.through(day, city.points), mark = city.through(day, names), now = new Float32Array(city.points.length), marks = new Float32Array(names.length);
        map = {
          marks,
          at: (s) => { move(s, now); mark(s, marks); },
          trace: (kind, s, ax, ay) => {
            const path = new Path2D();
            for (const l of city.lines) if (l.kind === kind) for (let i = l.from; i < l.to; i++) { const x = ax + now[i * 2] * s, y = ay - now[i * 2 + 1] * s; if (i === l.from) path.moveTo(x, y); else path.lineTo(x, y); }
            return path;
          },
        };
        draw();
      }).catch(() => setFailed(true));
    }, { rootMargin: "150% 0px" });
    near.observe(el);
    return () => { gone = true; size.disconnect(); near.disconnect(); };
  }, []);

  // Daytime hardly changes, so it passes quickly. The evening is where the city comes apart.
  useStage(track, (p, view) => show.current(p < 0.42 ? part(0.05, 0.42, p) * 24 : 24 + part(0.42, 0.94, p) * (STEPS - 1 - 24), view),
    () => show.current(step));

  return (
    <div className="track day-track" ref={track}>
      <section className="stage day" aria-labelledby="elastic">
        <canvas ref={canvas} role="img" aria-label="Hyderabad drawn by travel time from Charminar. The city keeps its shape through the day and spreads far apart from about 10:30 pm, as buses and metro trains thin out." />
        <div className="day-words">{children}</div>
        <div className="day-clock">
          <p className="day-now"><span className="day-time">9:00</span> <span className="day-half">am</span></p>
          <p>Charminar to HITEC City takes <b className="day-trip">{words(hours[6][HITEC])}</b> by bus, metro and foot.</p>
          <label className="day-slide">Time of day
            <input type="range" min={0} max={STEPS - 1} value={step} aria-valuetext={clockText(step).join(" ")} onChange={(e) => { setStep(+e.target.value); show.current(+e.target.value); }} />
          </label>
          {failed && <p>The map did not load. Reload the page to try again.</p>}
        </div>
      </section>
    </div>
  );
}

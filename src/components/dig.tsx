"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MOVES, Pace, clamp, ease, mix, useStage, type View } from "@/lib/stage";

/** Places in the cliff picture, as shares of its width and height: the surface, one year of rock, and Wonder Woman's skeleton. */
const SURFACE = 0.2, YEAR = 0.05955, HER = [0.858, 0.7229], SHAPE = 16 / 9;
/** The torn edge of the hole: a fixed rough circle, as radius by angle. */
const TEETH = Array.from({ length: 84 }, (_, i) => 1 + 0.055 * Math.sin(i * 12.9898) + 0.05 * Math.sin(i * 4.1 + 1) + 0.09 * Math.sin((i / 84) * 6.283 * 3 + 0.6));

const tear = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  g.beginPath();
  TEETH.forEach((t, i) => { const a = (i / TEETH.length) * 2 * Math.PI; g.lineTo(x + Math.cos(a) * r * t * 1.12, y + Math.sin(a) * r * t); });
  g.closePath();
};

/** Scrolling digs down through the cliff to one fossil. Then the rock gives way, and the animal is alive behind it. */
export default function Dig({ children }: { children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const show = useRef<(p: number, view: View) => void>(() => {});
  const wanted = useRef(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!matchMedia(MOVES).matches) return;
    const el = canvas.current!, stage = el.parentElement!, g = el.getContext("2d")!, v = video.current!, pace = new Pace();
    const words = stage.querySelector<HTMLElement>(".dig-words")!, year = stage.querySelector<HTMLElement>(".dig-year")!, count = year.querySelector("b")!, alive = stage.querySelector<HTMLElement>(".dig-alive")!;
    let rock: CanvasImageSource | null = null, iw = 0, ih = 0, w = 0, h = 0, at = 0, said = 0, gone = false;

    const draw = () => {
      if (!w) return;
      const tall = w / h < 1, p = at;
      const base = tall ? h * 1.02 : Math.max(h * 1.12, w / SHAPE);
      // Three views, melting into each other: the whole cliff, the deep middle, and her.
      const a = ease(0.02, 0.4, p), b = ease(0.24, 0.62, p), c = ease(0.6, 0.98, p);
      const scale = base * (1 + 0.75 * a + (tall ? 0.5 : 0.95) * b + 0.55 * c);
      const fx = mix(mix(tall ? 0.45 : 0.5, 0.44, a), HER[0], b), fy = mix(mix(SURFACE + 0.02, 0.47, a), HER[1], b);
      const cy = h * mix(tall ? 0.5 : 0.56, tall ? 0.42 : 0.5, a), iwide = scale * SHAPE;
      const left = clamp(w / 2 - fx * iwide, w - iwide, 0), top = Math.max(cy - fy * scale, h - scale);
      g.setTransform(el.width / w, 0, 0, el.width / w, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.fillStyle = "#7cb3be"; g.fillRect(0, 0, w, h);
      if (rock) g.drawImage(rock, 0, 0, iw, ih, left, top, iwide, scale);

      const hx = left + HER[0] * iwide, hy = top + HER[1] * scale;
      const open = ease(0.6, 0.95, p), r = open * Math.hypot(Math.max(hx, w - hx), Math.max(hy, h - hy)) * 1.32;
      const crack = ease(0.53, 0.64, p) * (1 - ease(0.8, 0.95, p));
      if (crack > 0) {
        // Cracks run ahead of the hole.
        g.strokeStyle = "rgb(43 15 24 / .9)"; g.lineJoin = "round";
        for (let i = 0; i < 9; i++) {
          let x = hx, y = hy, turn = (i / 9) * 6.283 + Math.sin(i * 7) * 0.3;
          g.lineWidth = 2.6 * crack; g.beginPath(); g.moveTo(x, y);
          for (let k = 0; k < 7; k++) { turn += Math.sin(i * 5.3 + k * 2.7) * 0.55; const len = (h * 0.045 + r * 0.2) * crack; x += Math.cos(turn) * len; y += Math.sin(turn) * len; g.lineTo(x, y); }
          g.stroke();
        }
      }
      if (r > 1) {
        tear(g, hx, hy, r * 1.05 + 10); g.fillStyle = "#2b0f18"; g.fill();
        tear(g, hx, hy, r * 1.02 + 3); g.fillStyle = "#e9b98f"; g.fill();
        g.globalCompositeOperation = "destination-out"; tear(g, hx, hy, r); g.fill();
        g.globalCompositeOperation = "source-over";
        // Pieces of the wall, thrown clear and falling.
        if (rock && open < 1) for (let i = 0; i < 34; i++) {
          const turn = (i / 34) * 6.283 + Math.sin(i * 3.7) * 0.2, out = r * (0.72 + 0.5 * Math.abs(Math.sin(i * 9.1))), fall = open * open * h * (0.35 + 0.4 * Math.abs(Math.sin(i * 2.3)));
          const x = hx + Math.cos(turn) * out, y = hy + Math.sin(turn) * out + fall, size = (0.01 + 0.045 * Math.abs(Math.sin(i * 5.9)) ** 2) * h * Math.min(open * 6, 1);
          g.save(); g.translate(x, y); g.rotate(turn + open * 5 * Math.sin(i * 1.7)); g.beginPath();
          for (let k = 0; k < 4; k++) { const q = (k / 4) * 6.283 + Math.sin(i * 4.7 + k) * 0.45, d = size * (0.45 + 0.75 * Math.abs(Math.sin(i * 3 + k * 2.1))); g.lineTo(Math.cos(q) * d * 1.35, Math.sin(q) * d * 0.8); }
          g.closePath(); g.strokeStyle = "#2b0f18"; g.lineWidth = 5; g.lineJoin = "round"; g.stroke(); g.clip();
          g.drawImage(rock, 0.945 * iw, (0.3 + 0.55 * Math.abs(Math.sin(i * 2.9))) * ih, ih * 0.06, ih * 0.06, -size * 1.7, -size * 1.7, size * 3.4, size * 3.4);
          g.restore();
        }
      }
      const up = ease(0.03, 0.2, p);
      words.style.opacity = String(1 - up); words.style.transform = `translateY(${-up * 70}px)`; words.style.visibility = up === 1 ? "hidden" : "";
      const depth = clamp((cy - top) / scale, SURFACE, 0.97), n = clamp(13 - Math.floor((depth - SURFACE) / YEAR), 1, 13);
      if (n !== said) { said = n; count.textContent = String(n); }
      year.style.opacity = String(ease(0.1, 0.18, p) * (1 - ease(0.6, 0.7, p)));
      const risen = ease(0.84, 0.97, p);
      alive.style.opacity = String(risen); alive.style.transform = `translateY(${(1 - risen) * 48}px)`; alive.style.visibility = risen ? "visible" : "hidden";
      if (open > 0 && v.paused && wanted.current) v.play().catch(() => {}); else if (!open && !v.paused) v.pause();
    };
    const fit = () => { w = el.clientWidth; h = el.clientHeight; el.width = Math.round(w * pace.ratio); el.height = Math.round(h * pace.ratio); draw(); };
    show.current = (p, view) => { at = p; if (rock && pace.felt(view.dt)) fit(); else draw(); };
    const size = new ResizeObserver(fit);
    size.observe(el);
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { v.pause(); return; }
      if (!v.src) {
        const kind = innerWidth / innerHeight < 1 ? "tall" : "wide";
        v.poster = `/media/fossil-alive-${kind}.webp`; v.src = `/media/fossil-alive-${kind}.mp4`; v.preload = "auto";
        const img = new Image();
        img.src = "/media/cliff.avif";
        img.decode().catch(() => { img.src = "/media/cliff.webp"; return img.decode(); }).then(() => {
          if (gone) return;
          iw = img.naturalWidth; ih = img.naturalHeight;
          // Ready on the graphics card before the first frame needs it.
          return createImageBitmap(img).then((b) => { rock = b; }, () => { rock = img; }).then(draw);
        }).catch(() => {});
      }
      draw();
    }, { rootMargin: "140% 0px" });
    near.observe(stage);
    return () => { gone = true; size.disconnect(); near.disconnect(); if (rock && "close" in rock) (rock as ImageBitmap).close(); };
  }, []);

  useStage(track, (p, view) => show.current(p, view), () => {
    track.current?.querySelectorAll<HTMLElement>(".dig-words, .dig-year, .dig-alive").forEach((e) => e.removeAttribute("style"));
  });

  return (
    <div className="track dig-track" ref={track}>
      <section className="stage dig" aria-labelledby="fossil">
        <video ref={video} muted loop playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label="A herd of red fish-like animals moving over a sandy hillside by the sea" />
        <canvas ref={canvas} role="img" aria-label="A striped cliff. Coloured shapes rise through the layers, one for each kind of animal, with skeletons inside." />
        <div className="dig-words">{children}</div>
        <p className="dig-year" aria-hidden="true">Year <b>13</b></p>
        <div className="dig-alive">
          <h3>Wonder Woman</h3>
          <p><i lang="la">Kaleceras magnus</i></p>
          <p>Died out in year 7. Behind the rock, it is year 5 and they are alive.</p>
          <button type="button" onClick={() => { const v = video.current!; wanted.current = v.paused; if (v.paused) v.play().catch(() => {}); else v.pause(); }} aria-label={playing ? "Pause the film" : "Play the film"}>
            {playing ? <Pause size={18} fill="currentColor" strokeWidth={0} /> : <Play size={18} fill="currentColor" strokeWidth={0} />}
          </button>
        </div>
      </section>
    </div>
  );
}

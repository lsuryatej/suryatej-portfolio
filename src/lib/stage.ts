"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Scenes that scrolling plays. A scene is a tall track with a sticky stage inside; how far the track has passed is `p`,
 * from 0 to 1. The page itself always scrolls natively. Only the drawing follows, a few frames behind, so the steps of a
 * mouse wheel come out smooth.
 *
 * The same condition is in globals.css. People who ask for less motion, very short windows and pages without scripts get
 * every scene laid out as an ordinary section instead.
 */
export const MOVES = "(prefers-reduced-motion: no-preference) and (min-height: 34rem)";

export interface View {
  /** Size of the stage, in CSS pixels. */
  w: number; h: number;
  /** 0 when the track's top edge enters at the bottom of the window, 1 when it reaches the top. */
  enter: number;
  /** Milliseconds since the last drawn frame, for judging how the device copes. */
  dt: number;
}
interface Scene { track: HTMLElement; draw: (p: number, view: View) => void; top: number; height: number; w: number; h: number; at: number; drawn: number; away?: boolean }

const scenes = new Set<Scene>();
let raf = 0, last = 0, lastY = 0, watch: ResizeObserver | null = null;

function measure(s: Scene) {
  const box = s.track.getBoundingClientRect(), stage = s.track.firstElementChild as HTMLElement;
  Object.assign(s, { top: box.top + scrollY, height: box.height, w: stage.offsetWidth, h: stage.offsetHeight, drawn: NaN });
}
function frame(t: number) {
  raf = 0;
  const dt = Math.min(t - last, 100), y = scrollY, jumped = Math.abs(y - lastY) > innerHeight * 1.5;
  last = t; lastY = y;
  let moving = false;
  for (const s of scenes) {
    /* Safari paints its bottom bar in the colour of the last sticky thing it saw, so a scene lets go once it is well out of sight. */
    const away = y < s.top - innerHeight * 1.5 || y > s.top + s.height + innerHeight * 0.25;
    if (away !== s.away) { s.away = away; s.track.toggleAttribute("data-away", away); }
    if (y < s.top - innerHeight * 1.3 || y > s.top + s.height + innerHeight * 0.3) { s.at = y; continue; }
    s.at = jumped || Number.isNaN(s.at) ? y : s.at + (y - s.at) * (1 - Math.exp(-dt / 75));
    if (Math.abs(y - s.at) < 0.4) s.at = y; else moving = true;
    if (s.at === s.drawn) continue;
    s.drawn = s.at;
    s.draw(clamp((s.at - s.top) / Math.max(s.height - s.h, 1)), { w: s.w, h: s.h, enter: clamp(1 + (s.at - s.top) / innerHeight), dt });
  }
  if (moving) wake();
}
const wake = () => { if (!raf) { raf = requestAnimationFrame(frame); if (performance.now() - last > 200) last = performance.now() - 16; } };
const resized = () => { scenes.forEach(measure); wake(); };

/** Runs `draw` whenever the track moves. `rest` puts things back when scenes are switched off. */
export function useStage(track: RefObject<HTMLElement | null>, draw: Scene["draw"], rest?: () => void) {
  const calls = useRef({ draw, rest });
  useEffect(() => { calls.current = { draw, rest }; });
  useEffect(() => {
    const ok = matchMedia(MOVES);
    let scene: Scene | null = null;
    const off = () => {
      if (!scene) return;
      scene.track.removeAttribute("data-away"); scenes.delete(scene); scene = null;
      if (scenes.size) return;
      removeEventListener("scroll", wake); watch?.disconnect(); watch = null; cancelAnimationFrame(raf); raf = 0;
    };
    const set = () => {
      off();
      if (!ok.matches) { calls.current.rest?.(); return; }
      scene = { track: track.current!, draw: (p, v) => calls.current.draw(p, v), top: 0, height: 0, w: 0, h: 0, at: NaN, drawn: NaN };
      if (!scenes.size) {
        addEventListener("scroll", wake, { passive: true });
        watch = new ResizeObserver(resized);
        watch.observe(document.body);
      }
      scenes.add(scene); measure(scene); wake();
    };
    set();
    ok.addEventListener("change", set);
    return () => { ok.removeEventListener("change", set); off(); };
  }, [track]);
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Where `v` is between `a` and `b`, eased at both ends. */
export const ease = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
/** The same, straight. */
export const part = (a: number, b: number, v: number) => clamp((v - a) / (b - a));

/** Scrolls so that a track sits at `p`. */
export function scrollToPart(track: HTMLElement, p: number) {
  const stage = track.firstElementChild as HTMLElement;
  scrollTo({ top: track.getBoundingClientRect().top + scrollY + p * (track.offsetHeight - stage.offsetHeight) + 1, behavior: "smooth" });
}

/** Lowers the sharpness of a canvas if the device cannot keep up, and tells it to redraw. */
export class Pace {
  ratio: number;
  private slow = 0; private seen = 0;
  constructor() { this.ratio = Math.min(typeof devicePixelRatio === "number" ? devicePixelRatio : 1, 2); }
  /** True when the canvas should be resized to the new `ratio`. */
  felt(dt: number) {
    if (dt >= 100) return false;
    this.seen++;
    if (dt > 24) this.slow++;
    if (this.seen < 24) return false;
    const bad = this.slow > 10;
    this.seen = this.slow = 0;
    if (!bad || this.ratio <= 1) return false;
    this.ratio = Math.max(1, this.ratio * 0.72);
    return true;
  }
}

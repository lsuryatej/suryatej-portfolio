"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** A silent loop that plays only while it is on screen, and stays still for people who ask for less motion. */
export default function Film({ src, poster, label, width, height, clock }: {
  src: string; poster: string; label: string; width: number; height: number;
  /** First and last hour shown, when the film is a day passing. */
  clock?: [number, number];
}) {
  const video = useRef<HTMLVideoElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(false);
  const stopped = useRef(false);

  useEffect(() => {
    const v = video.current!;
    stopped.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const near = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stopped.current) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.25 });
    near.observe(v);
    let raf = 0;
    const tick = () => {
      if (clock && time.current && v.duration) {
        const m = Math.round((clock[0] + (clock[1] - clock[0]) * (v.currentTime / v.duration)) * 12) * 5;
        const h = Math.floor(m / 60);
        time.current.textContent = `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
      }
      raf = v.paused ? 0 : requestAnimationFrame(tick);
    };
    const on = () => { setPlaying(true); if (!raf) raf = requestAnimationFrame(tick); };
    const off = () => setPlaying(false);
    v.addEventListener("play", on);
    v.addEventListener("pause", off);
    return () => { near.disconnect(); cancelAnimationFrame(raf); v.removeEventListener("play", on); v.removeEventListener("pause", off); };
  }, [clock]);

  const toggle = () => {
    const v = video.current!;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  };
  return (
    <div className="film">
      <video ref={video} src={src} poster={poster} width={width} height={height} muted loop playsInline preload="none" aria-label={label} />
      <button type="button" onClick={toggle} aria-label={playing ? "Pause the film" : "Play the film"}>
        {playing ? <Pause size={18} fill="currentColor" strokeWidth={0} /> : <Play size={18} fill="currentColor" strokeWidth={0} />}
        {clock && <span ref={time}>9:00 am</span>}
      </button>
    </div>
  );
}

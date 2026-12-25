"use client";

import { useEffect, useRef, type FocusEvent, type ReactNode } from "react";
import { clamp, useStage } from "@/lib/stage";

/** Full-width panels that stop at the top of the window while the next one slides over them. */
export default function Deck({ children }: { children: ReactNode }) {
  const deck = useRef<HTMLDivElement>(null);
  const tall = useRef<number[]>([]);
  const panels = () => [...deck.current!.children] as HTMLElement[];

  useEffect(() => {
    /* A panel taller than the window sticks by its bottom edge, so all of it is seen before it is covered. */
    const size = new ResizeObserver(() => { tall.current = panels().map((p) => { p.style.setProperty("--h", `${p.offsetHeight}px`); return p.offsetHeight; }); });
    panels().forEach((p) => size.observe(p));
    return () => size.disconnect();
  }, []);

  useStage(deck, (p, { h }) => {
    const hs = tall.current, start = deck.current!.getBoundingClientRect().top, gone = p * (hs.reduce((a, b) => a + b, 0) - h);
    let top = 0;
    panels().forEach((el, i) => {
      const covered = i === hs.length - 1 ? 0 : clamp((gone - top - Math.max(0, hs[i] - innerHeight)) / hs[i]);
      /* Not sticky while it is still low on the screen, or Safari's bottom bar takes its colour and keeps it. */
      el.toggleAttribute("data-low", start + top > innerHeight * 0.6);
      const inner = el.firstElementChild as HTMLElement;
      inner.style.transform = covered ? `translateY(${(covered * hs[i] * -0.16).toFixed(1)}px)` : "";
      inner.style.opacity = covered ? String(1 - covered * 0.75) : "";
      top += hs[i];
    });
  }, () => { if (deck.current) panels().forEach((el) => { el.removeAttribute("data-low"); (el.firstElementChild as HTMLElement).removeAttribute("style"); }); });

  /** Tabbing back to a covered panel brings it out again. */
  const uncover = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.target.matches(":focus-visible")) return;
    const all = panels(), i = all.findIndex((p) => p.contains(e.target)), next = all[i + 1];
    if (!next || getComputedStyle(next).position !== "sticky" || next.getBoundingClientRect().top >= e.target.getBoundingClientRect().bottom) return;
    const above = tall.current.slice(0, i).reduce((a, b) => a + b, 0);
    scrollTo({ top: deck.current!.getBoundingClientRect().top + scrollY + above, behavior: "instant" });
  };
  return <div className="deck" ref={deck} onFocus={uncover}>{children}</div>;
}

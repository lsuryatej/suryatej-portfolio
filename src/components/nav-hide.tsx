"use client";

import { useEffect, useRef } from "react";

/** The links at the top. They leave when you scroll down, so nothing covers a scene, and come back as soon as you scroll up. */
export default function NavHide({ children }: { children: React.ReactNode }) {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    let from = scrollY;
    const on = () => {
      const y = scrollY, el = nav.current!;
      if (Math.abs(y - from) < 8 && y > 40) return;
      el.dataset.at = y < 40 ? "top" : y > from ? "away" : "back";
      from = y;
    };
    // Opened part of the way down (a link, or coming back): the links need their background.
    if (from >= 40) nav.current!.dataset.at = "back";
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return <nav className="nav" ref={nav} data-at="top" aria-label="Main">{children}</nav>;
}

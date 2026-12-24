"use client";

import { useEffect, useRef, useState } from "react";
import { margin } from "@/lib/jot";

const NOTE = `Sunday biryani
people = 7
chicken = people * 180 g
rice = people * 120 g
chicken to kg

groceries = 2140
auto = 170
total
(groceries + auto) / people`;
const HINT = "people = 7";

/** A note you can type in. It writes itself the first time it is seen, and the answers follow each line. */
export default function JotNote() {
  const [text, setText] = useState(NOTE);
  const field = useRef<HTMLTextAreaElement>(null);
  const raf = useRef(0);

  useEffect(() => {
    const el = field.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight) return;
    setText("");
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      let t0 = 0;
      const type = (t: number) => {
        t0 ||= t;
        const n = Math.min(Math.floor((t - t0) / 13), NOTE.length);
        setText(NOTE.slice(0, n));
        if (n < NOTE.length) raf.current = requestAnimationFrame(type);
      };
      raf.current = requestAnimationFrame(type);
    }, { threshold: 0.3 });
    seen.observe(el);
    return () => { seen.disconnect(); cancelAnimationFrame(raf.current); };
  }, []);

  const mine = () => { if (raf.current) { cancelAnimationFrame(raf.current); raf.current = 0; setText((t) => (NOTE.startsWith(t) ? NOTE : t)); } };
  const change = () => {
    mine();
    const el = field.current!, at = NOTE.indexOf(HINT) + HINT.length;
    if (text !== NOTE) setText(NOTE);
    requestAnimationFrame(() => { el.focus({ preventScroll: true }); el.setSelectionRange(at - 1, at); });
  };
  const answers = margin(text);
  return (
    <div className="jot">
      <div className="jot-paper">
        <textarea ref={field} aria-label="A Jot note you can type in" aria-describedby="jot-answers" value={text} rows={Math.max(NOTE.split("\n").length, answers.length)}
          onPointerDown={mine} onFocus={mine} onChange={(e) => setText(e.target.value)} wrap="off" spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" />
        <div className="jot-margin" id="jot-answers">{answers.map((a, i) => <output key={i}>{a}</output>)}</div>
      </div>
      <p><button type="button" className="jot-try" onClick={change}>Change the 7</button>, or write your own sums.</p>
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import { margin } from "@/lib/jot";
import { part, useStage } from "@/lib/stage";

const NOTE = `Sunday biryani
people = 7
chicken = people * 180 g
rice = people * 120 g
chicken to kg

food = 2140
auto = 170
total
(food + auto) / people`;
const HINT = "people = 7";

/** A note you can type in. Scrolling writes it once, and the answers follow each line. */
export default function JotNote() {
  const [text, setText] = useState(NOTE);
  const field = useRef<HTMLTextAreaElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const written = useRef(false);

  useStage(box, (_, { enter }) => {
    if (written.current) return;
    const n = Math.round(part(0.12, 0.62, enter) * NOTE.length);
    written.current = n === NOTE.length;
    setText(NOTE.slice(0, n));
  }, () => { if (!written.current) setText(NOTE); });

  const mine = () => { if (!written.current) { written.current = true; setText(NOTE); } };
  const change = () => {
    mine();
    const el = field.current!, at = NOTE.indexOf(HINT) + HINT.length;
    if (text !== NOTE) setText(NOTE);
    requestAnimationFrame(() => { el.focus({ preventScroll: true }); el.setSelectionRange(at - 1, at); });
  };
  const answers = margin(text);
  const before = text.split("\n"), writing = text !== NOTE && NOTE.startsWith(text);
  return (
    <div className="jot" ref={box}>
      <div className="jot-paper">
        <textarea ref={field} aria-label="A Jot note you can type in" aria-describedby="jot-answers" value={text} rows={Math.max(NOTE.split("\n").length, answers.length)}
          onPointerDown={mine} onFocus={mine} onChange={(e) => setText(e.target.value)} wrap="off" spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" />
        <div className="jot-margin" id="jot-answers">{answers.map((a, i) => <output key={i} data-long={a.length > 9 || undefined}>{a}</output>)}</div>
        {writing && <span className="jot-caret" aria-hidden style={{ transform: `translate(${before.at(-1)!.length}ch, calc(${before.length - 1} * var(--row)))` }} />}
      </div>
      <p className="jot-hint"><button type="button" className="jot-try" onClick={change}>Change the 7</button>, or write your own sums.</p>
    </div>
  );
}

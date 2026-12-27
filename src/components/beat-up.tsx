"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { part, useStage } from "@/lib/stage";

/** One week from the project's own test: 60 trading days of closes, the day of the call, and the five days after. */
interface Week { who: string; when: string; line: Uint8Array; move: number; rule: boolean }
type Mark = { you: boolean; up: boolean; rule: boolean };

const NAMES = ["Apple", "Microsoft", "Johnson & Johnson", "Exxon", "Coca-Cola", "JPMorgan", "Procter & Gamble", "Visa", "Home Depot", "Pfizer"];
const DAY = 60, SIZE = 72, TURNS = 10;

/** Made by scripts/export-up.py. */
function read(file: ArrayBuffer): Week[] {
  const v = new DataView(file);
  return Array.from({ length: file.byteLength / SIZE }, (_, i) => {
    const at = i * SIZE;
    const date = new Date(Date.UTC(2015, 0, 1 + v.getUint16(at + 2, true)));
    return {
      who: NAMES[v.getUint8(at)], rule: v.getUint8(at + 1) === 1, move: v.getInt16(at + 4, true) / 10,
      when: date.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }),
      line: new Uint8Array(file, at + 6, SIZE - 6),
    };
  });
}
function deal(all: Week[]) {
  const deck = [...all];
  for (let i = 0; i < TURNS; i++) { const j = i + Math.floor(Math.random() * (deck.length - i)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck.slice(0, TURNS);
}
/** The day of the call always sits half way up, so the empty space gives nothing away. */
function paths(line: Uint8Array) {
  const mid = line[DAY], far = Math.max(...line.map((v) => Math.abs(v - mid))) * 1.1 || 1;
  const up = (i: number) => 50 - ((line[i] - mid) / far) * 50;
  const at = (i: number) => `${((i / (SIZE - 7)) * 100).toFixed(2)} ${up(i).toFixed(2)}`;
  const run = (a: number, b: number) => "M" + Array.from({ length: b - a + 1 }, (_, k) => at(a + k)).join("L");
  return { past: run(0, DAY), next: run(DAY, SIZE - 7), up };
}
const NOW = `${(DAY / (SIZE - 7)) * 100}%`;

function Marks({ name, marks, of }: { name: string; marks: Mark[]; of: "you" | "up" }) {
  const n = marks.filter((m) => m[of]).length;
  return (
    <div className="up-row">
      <span>{name}</span>
      <span className="up-marks" aria-hidden="true">
        {Array.from({ length: TURNS }, (_, i) => <i key={i} className={!marks[i] ? "" : marks[i][of] ? "hit" : "miss"} />)}
      </span>
      <b>{n}<span className="unseen"> right</span></b>
    </div>
  );
}

export default function BeatUp() {
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("");
  const [failed, setFailed] = useState(false);
  const all = useRef<Week[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const ask = useRef<HTMLDivElement>(null);
  const past = useRef<SVGPathElement>(null);
  const pen = useRef<HTMLSpanElement>(null);
  const drawn = useRef(1);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const r = await fetch("/media/up.dat");
      if (!r.ok) throw new Error(String(r.status));
      all.current = read(await r.arrayBuffer());
      setWeeks(deal(all.current));
    } catch { setFailed(true); }
  }, []);
  useEffect(() => {
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load(); } }, { rootMargin: "600px" });
    near.observe(box.current!);
    return () => near.disconnect();
  }, [load]);

  const turn = open ? marks.length - 1 : marks.length;
  const over = marks.length === TURNS && !open;
  const week = weeks[Math.min(turn, TURNS - 1)];
  const line = week && paths(week.line);
  const guess = (up: boolean) => {
    if (!week || open || over) return;
    const rose = week.move > 0, right = up === rose;
    setMarks([...marks, { you: right, up: rose, rule: week.rule === rose }]);
    setSaid(`${right ? "Right." : "Wrong."} ${week.who}, ${week.when}: ${rose ? "up" : "down"} ${Math.abs(week.move)}%.`);
    setOpen(true);
  };
  /** The answer stays with its own chart until the visitor moves on. */
  const next = () => { setSaid(""); setOpen(false); };
  // The buttons swap places. A click from the keyboard has no detail, and its focus must not be left behind.
  const keys = useRef(false);
  useEffect(() => { if (keys.current) ask.current?.querySelector("button")?.focus({ preventScroll: true }); keys.current = false; }, [open, marks.length]);
  /** The first line is drawn by scrolling, with the dot as its pen. After a guess, lines simply appear. */
  const sketch = (t: number) => {
    drawn.current = t;
    if (!line || !past.current || !pen.current) return;
    if (t === 1 || marks.length) { past.current.style.clipPath = pen.current.style.transform = ""; return; }
    const day = t * DAY, i = Math.min(Math.floor(day), DAY - 1), y = line.up(i) + (line.up(i + 1) - line.up(i)) * (day - i), box = pen.current.parentElement!;
    past.current.style.clipPath = `inset(-10% ${(1 - t) * 100}% -10% 0)`;
    pen.current.style.transform = `translate(${((day - DAY) / (SIZE - 7)) * box.clientWidth}px, ${((y - 50) / 100) * box.clientHeight}px)`;
  };
  useStage(box, (_, { enter }) => sketch(part(0.2, 0.6, enter)), () => sketch(1));
  useEffect(() => { sketch(drawn.current); });
  const again = () => { setMarks([]); setSaid(""); setWeeks(deal(all.current)); };
  const count = (k: keyof Mark) => marks.filter((m) => m[k]).length;
  const you = count("you"), up = count("up");

  return (
    <div className="up" ref={box}>
      <div className="up-chart">
        {line && (
          <svg key={turn} viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`A share price over 60 trading days, ending ${week.line[DAY] >= week.line[0] ? "higher" : "lower"} than it began`}>
            <path className="up-past" ref={past} d={line.past} />
            <path className={`up-next ${week.move > 0 ? "rose" : "fell"}`} data-open={open || over || undefined} d={line.next} />
          </svg>
        )}
        <span className="up-now" style={{ left: NOW }} aria-hidden="true" />
        <span className="up-pen" style={{ left: NOW }} ref={pen} aria-hidden="true" />
        {failed && <p className="up-failed">The charts did not load. <button type="button" onClick={load}>Try again</button></p>}
      </div>
      <p className="up-said" role="status">{over
        ? <><b>{you > up ? "You beat “up”." : you === up ? "You tied with “up”." : "“Up” beat you."}</b> You {you}, always “up” {up}, my best forecaster {count("rule")}, on the same ten weeks.</>
        : said || "A real share, 60 trading days. Is it higher or lower five days later?"}</p>
      <div className="up-ask" ref={ask} onClickCapture={(e) => { keys.current = e.detail === 0; }}>
        {over
          ? <button type="button" className="button" onClick={again}>Ten more</button>
          : open ? <button type="button" className="button" onClick={next}>{marks.length < TURNS ? "Next share" : "See how you did"}<ArrowRight size={20} aria-hidden /></button>
          : [true, false].map((u) => <button key={String(u)} type="button" className={u ? "rose" : "fell"} aria-disabled={!week} onClick={() => guess(u)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={u ? "M12 3 22 20H2z" : "M12 21 2 4h20z"} /></svg>{u ? "Up" : "Down"}</button>)}
      </div>
      <div className="up-score">
        <Marks name="You" marks={marks} of="you" />
        <Marks name="Always “up”" marks={marks} of="up" />
      </div>
    </div>
  );
}

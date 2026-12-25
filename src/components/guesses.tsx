"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Deck from "@/components/deck";
import { studies } from "@/lib/data";

const { gold, parcels, search, bank } = studies;

/** The question and its answer share one space, so nothing on the page jumps when it turns over. */
function Ask({ look, study, question, all, children, answer }: {
  look: string; study: { finding: string; text: string; name: string; href?: string }; question: string; all: boolean;
  children: (done: (said?: string) => void) => ReactNode; answer: ReactNode;
}) {
  const [told, setTold] = useState<string | null>(null);
  const back = useRef<HTMLDivElement>(null);
  const open = all || told !== null;
  useEffect(() => { if (told !== null) back.current?.focus({ preventScroll: true }); }, [told]);
  return (
    <article className={`ask ${look}`} data-open={open || undefined}>
      <div className="ask-in">
        <div className="ask-front" inert={open}>
          <h3>{question}</h3>
          {children((said = "") => setTold(said))}
        </div>
        <div className="ask-back" ref={back} tabIndex={-1} inert={!open}>
          <p className="ask-told">{told || "\u00a0"}</p>
          <h3>{study.finding}</h3>
          {answer}
          <p>{study.text}</p>
          <p className="small">{study.href ? <a href={study.href}>{study.name}</a> : `${study.name}. Not published.`}</p>
        </div>
      </div>
    </article>
  );
}

const Star = ({ fill = 1 }: { fill?: number }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path className="star-line" d="m12 2.5 2.9 6.2 6.7.8-5 4.6 1.4 6.7-6-3.4-6 3.4 1.4-6.7-5-4.6 6.7-.8z" />
    <path className="star-full" style={{ clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)` }} d="m12 2.5 2.9 6.2 6.7.8-5 4.6 1.4 6.7-6-3.4-6 3.4 1.4-6.7-5-4.6 6.7-.8z" />
  </svg>
);
const Stars = ({ of }: { of: number }) => <span className="stars" role="img" aria-label={`${of} stars out of 5`}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} fill={Math.min(Math.max(of - i, 0), 1)} />)}</span>;

export default function Guesses() {
  const [all, setAll] = useState(false);
  const [bet, setBet] = useState(50);
  const [over, setOver] = useState(0);
  const most = Math.max(...gold.years.map(Math.abs));
  return (
    <div className="guesses">
      <div className="guesses-top">
        <h3>Four more. Guess before you look.</h3>
        <button type="button" className="plain" aria-pressed={all} onClick={() => setAll(!all)}>{all ? "Hide the answers" : "Just show me the answers"}</button>
      </div>

      <Deck>
      <Ask look="gold" study={gold} all={all} question="What does gold do in the 30 trading days before Dhanteras?"
        answer={
          <figure>
            <div className="gold-years" role="img" aria-label="Gold in rupees rose before Dhanteras in 13 of 22 years and fell in 9">
              {gold.years.map((v, i) => <i key={i} className={v > 0 ? "rose" : "fell"} style={{ "--v": Math.abs(v) / most, "--i": i } as React.CSSProperties} />)}
            </div>
            <figcaption className="small">Each bar is a year, 2004 to 2025. Up in 13, down in 9.</figcaption>
          </figure>
        }>
        {(done) => (
          <div className="ask-picks">
            {["It climbs", "It dips", "No real pattern"].map((x, i) => <button key={x} type="button" onClick={() => done(i === 2 ? "You got it." : `You said “${x.toLowerCase()}”.`)}>{x}</button>)}
          </div>
        )}
      </Ask>

      <Ask look="parcels" study={parcels} all={all} question="Parcels that came on time got 4.29 stars on average. How many did late ones get?"
        answer={<div className="parcel-stars"><p><Stars of={4.29} /> <b>4.29</b> on time</p><p><Stars of={2.57} /> <b>2.57</b> late</p></div>}>
        {(done) => (
          <div className="star-picks" role="group" aria-label="Your guess, in stars" onPointerLeave={() => setOver(0)}>
            {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={`${n} ${n > 1 ? "stars" : "star"}`} onPointerEnter={() => setOver(n)} onFocus={() => setOver(n)} onBlur={() => setOver(0)} onClick={() => done(n === 3 ? "You said 3. Very close." : `You said ${n}.`)}><Star fill={n <= over ? 1 : 0} /></button>)}
          </div>
        )}
      </Ask>

      <Ask look="search" study={search} all={all} question="I added related words to two searches. Which one did it help?"
        answer={
          <dl className="search-bars">{search.tries.map((t) => (
            <div key={t.asked}><dt>“{t.asked}”</dt>
              <dd><i style={{ "--v": t.plain } as React.CSSProperties} /><span>{t.plain.toFixed(2)} plain</span></dd>
              <dd className="more"><i style={{ "--v": t.added } as React.CSSProperties} /><span>{t.added.toFixed(2)} with added words</span></dd></div>
          ))}</dl>
        }>
        {(done) => (
          <div className="search-picks">
            {search.tries.map((t, i) => <button key={t.asked} type="button" onClick={() => done(i === 0 ? "You got it: the vague one." : "It was the other one.")}><b>{t.asked}</b><span>+ {t.words}</span></button>)}
          </div>
        )}
      </Ask>

      <Ask look="bank" study={bank} all={all} question="I trained a model on made-up bank customers, then tested it on real ones. How much of the real model’s score did it keep?"
        answer={<div className="bank-line" role="img" aria-label="It kept 93.7%"><i style={{ "--v": 0.937 } as React.CSSProperties} /><b>93.7%</b></div>}>
        {(done) => (
          <div className="bank-pick">
            <label>Your guess <output>{bet}%</output>
              <input type="range" min={0} max={100} value={bet} onChange={(e) => setBet(+e.target.value)} aria-valuetext={`${bet}%`} />
            </label>
            <button type="button" className="button" onClick={() => done(Math.abs(bet - 93.7) < 4 ? `You said ${bet}%. Very close.` : `You said ${bet}%.`)}>That’s my guess</button>
          </div>
        )}
      </Ask>
      </Deck>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { clamp, ease, useStage } from "@/lib/stage";

/** CivicSignal's own transcript of the meeting, word for word, with the second each line begins. */
const LINES: [second: number, text: string][] = [
  [1338, "Now on to the first order of business, which is the approval of the minutes from the meeting of July 8th, 2026."],
  [1351, "All in favour say aye."],
  [1353, "All those opposed say nay."],
  [1355, "The ayes have it."],
  [1357, "The minutes of the July meeting are approved."],
  [1361, "We’re now on to communications from her honour the mayor."],
  [1367, "Mr. Clerk, could you please read docket 1391."],
  [1371, "Docket number 1391, message in order authorizing the city of Boston to accept and expend the amount of $12,855,000 in the form of a grant,"],
  [1381, "Bloomberg Philanthropies grant awarded by Bloomberg Philanthropies to be administered by the officer workforce development."],
  [1391, "The grant will fund the skill trades initiative which aims to enhance vocational training, expand pre-apprenticeship opportunities and support students participation in registered apprenticeship programs."],
  [1405, "The initiative focuses on student persistence and completion, employer engagement and program coordination to build pathways in the construction industry, water utility management and other skill trades."],
  [1419, "This will be in collaboration with Boston public schools."],
  [1422, "Thank you, Mr. Clerk. Docket 1391 will be referred to the Committee on Labour and Economic Development."],
  [1431, "Mr. Clerk, could you please read docket 1392 and 1393 together?"],
];
const HIT = 12, START = LINES[0][0], END = LINES[HIT][0];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** The meeting runs past until the moment that answers the question. */
export default function Tape({ children }: { children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const spots = useRef<number[]>([]);

  useEffect(() => {
    const measure = () => { spots.current = [...list.current!.children].map((li) => (li as HTMLElement).offsetTop); };
    const size = new ResizeObserver(measure);
    size.observe(list.current!); measure();
    return () => size.disconnect();
  }, []);

  useStage(track, (p) => {
    const now = START + (END - START) * ease(-0.12, 0.72, p) + 0.001, at = clamp(LINES.findLastIndex(([s]) => s <= now), 0, HIT), tops = spots.current;
    const into = at === HIT ? 0 : (now - LINES[at][0]) / (LINES[at + 1][0] - LINES[at][0]);
    list.current!.style.transform = `translateY(${-(tops[at] + (at === HIT ? 0 : (tops[at + 1] - tops[at]) * into))}px)`;
    time.current!.textContent = clock(now);
    track.current!.dataset.found = String(p > 0.7);
    [...list.current!.children].forEach((li, i) => { (li as HTMLElement).dataset.now = String(i === at); });
  }, () => {
    list.current?.removeAttribute("style");
    if (time.current) time.current.textContent = clock(END);
    track.current?.removeAttribute("data-found");
  });

  return (
    <div className="track tape-track" ref={track}>
      <div className="stage tape">
        <div className="tape-words">
          {children}
          <p className="tape-ask">What happened to docket 1391?</p>
          <p className="tape-clock" aria-hidden="true"><b ref={time}>{clock(END)}</b></p>
        </div>
        <div className="tape-window">
          <ol ref={list} aria-label="What was said in the meeting">
            {LINES.map(([s, text], i) => <li key={s} className={i === HIT ? "hit" : undefined}><span>{clock(s)}</span><p>{text}</p></li>)}
          </ol>
        </div>
        <p className="small">The app’s own transcript, small mistakes included. Boston City Council, 22 July 2026. <a href="https://www.youtube.com/watch?v=c9qfOVC0TlE&t=1422s">Hear it at 23:42</a></p>
      </div>
    </div>
  );
}

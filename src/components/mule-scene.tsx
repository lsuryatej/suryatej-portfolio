"use client";

import { useRef } from "react";
import MuleNote, { type NoteHandle } from "@/components/mule-note";
import { ease, scrollToPart, useStage } from "@/lib/stage";

/** The note is lifted off the table, then turned over twice: one side for each detective. */
export default function MuleScene({ children, actions }: { children: React.ReactNode; actions: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const lift = useRef<HTMLDivElement>(null);
  const note = useRef<NoteHandle>(null);

  useStage(track, (p, { w, h, enter }) => {
    const up = ease(0.25, 1, enter + p * 0.9);
    lift.current!.style.transform = up === 1 ? "" : `translateY(${(1 - up) * h * 0.3}px) rotateX(${(1 - up) * 64}deg) rotateZ(${(1 - up) * -9}deg) scale(${1 + (1 - up) * (w < 900 ? 0.06 : 0.16)})`;
    words.current!.style.transform = up === 1 ? "" : `translateY(${(1 - up) * h * 0.16}px)`;
    note.current!.turn(ease(0.2, 0.44, p) + ease(0.58, 0.82, p));
  }, () => {
    lift.current?.removeAttribute("style"); words.current?.removeAttribute("style"); note.current?.rest();
  });

  return (
    <div className="track mule-track" ref={track}>
      <section className="stage scene mule" aria-labelledby="mule">
        <div className="scene-words" ref={words}>{children}</div>
        <div className="mule-lift" ref={lift}>
          <MuleNote handle={note} onPick={(i) => { if (!note.current?.turning) return false; scrollToPart(track.current!, [0.08, 0.51, 0.92][i]); return true; }} />
        </div>
        <div className="mule-actions">{actions}</div>
      </section>
    </div>
  );
}

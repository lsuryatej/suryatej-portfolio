"use client";

import { useState } from "react";
import { check } from "@/lib/claims";

const TRUE = "Docket 1391 was referred to the Committee on Labour and Economic Development.";
const LIES = [
  ["Say it passed", "Docket 1391 was passed by the council."],
  ["Say it was rejected", "Docket 1391 was rejected by the council."],
  ["Say something vague", "Docket 1391 made everyone in the room very happy."],
];

/** The answer can be edited. The checker reads it again after every letter. */
export default function Council() {
  const [text, setText] = useState(TRUE);
  const v = check(text);
  return (
    <div className="council">
      <div className="council-answer">
        <label htmlFor="council-text">The answer. Change it.</label>
        <textarea id="council-text" rows={3} maxLength={160} value={text} spellCheck={false} onChange={(e) => setText(e.target.value.replace(/\n/g, " "))} />
        <p className={`council-verdict ${v.is}`} role="status" key={v.is + v.stated}>
          <b>{v.is === "match" ? "Matches the record." : v.is === "caught" ? "Caught." : "Can’t be checked."}</b>{" "}
          {v.is === "match" ? "The meeting record also says “referred”."
            : v.is === "caught" ? `The answer said “${v.stated}”. The meeting record says “${v.actual}”.`
            : v.docket && v.docket !== "1391" ? "This page only holds the record for docket 1391."
            : "It says so instead of guessing. It only checks what happened to a docket."}
        </p>
        <p className="council-lies">
          {LIES.map(([name, lie]) => <button key={name} type="button" className="plain" onClick={() => setText(lie)}>{name}</button>)}
          <button type="button" className="plain" disabled={text === TRUE} onClick={() => setText(TRUE)}>Put it back</button>
        </p>
      </div>
    </div>
  );
}

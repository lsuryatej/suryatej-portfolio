"use client";

import { useState } from "react";
import { check, RECORD, type Claim } from "@/lib/claims";

const TRUE = "Docket 1391 was referred to the Committee on Labour and Economic Development.";
const LIES = [
  ["Add a “not”", "Docket 1391 was not referred to the Committee on Labour and Economic Development."],
  ["Change the committee", "Docket 1391 was referred to the Committee on Public Safety."],
  ["Say it passed", "Docket 1391 was passed by the council."],
  ["Say something vague", "Docket 1391 made everyone in the room very happy."],
];
const HEAD = { match: "Matches the record.", caught: "Caught.", unknown: "Can’t be checked." };

/** Why the worst claim got its verdict. Never says more than the record holds. */
function reason(c: Claim | undefined, all: Claim[]): string {
  if (!c) return "It says so instead of guessing. It only checks what happened to a docket, and which committee got it.";
  const record = RECORD[c.docket];
  if (!record) return "This page only holds the record for docket 1391.";
  const went = `The meeting record says “${record.outcome}”, to the ${record.committee}.`;
  if (c.is === "caught") return c.kind === "committee" ? `That is the wrong committee. ${went}` : `The answer said “${c.stated}”. The meeting record says “${record.outcome}”.`;
  if (c.is === "match") {
    if (c.stated.startsWith("not ")) return `The answer said “${c.stated}”. The meeting record says “${record.outcome}”.`;
    return all.some((x) => x.kind === "committee") ? "The meeting record has the same outcome and the same committee." : `The meeting record also says “${record.outcome}”.`;
  }
  if (c.kind === "tally") return "No vote count was recorded for this docket, so there is nothing to compare.";
  if (c.doubt) return "The answer does not plainly say what happened, so there is nothing firm to compare.";
  return went;
}

/** The answer can be edited. The checker reads it again after every letter. */
export default function Council() {
  const [text, setText] = useState(TRUE);
  const all = check(text), worst = all[0], is = worst?.is ?? "unknown";
  return (
    <div className="council">
      <div className="council-answer">
        <label htmlFor="council-text">The answer. Change it.</label>
        <textarea id="council-text" rows={3} maxLength={160} value={text} spellCheck={false} onChange={(e) => setText(e.target.value.replace(/\n/g, " "))} />
        <p className={`council-verdict ${is}`} role="status" key={is + reason(worst, all)}><b>{HEAD[is]}</b> {reason(worst, all)}</p>
        <p className="council-lies">
          {LIES.map(([name, lie]) => <button key={name} type="button" className="plain" onClick={() => setText(lie)}>{name}</button>)}
          <button type="button" className="plain" disabled={text === TRUE} onClick={() => setText(TRUE)}>Put it back</button>
        </p>
      </div>
    </div>
  );
}

/** CivicSignal's own claim checker (agent/claims.py), rewritten for the web. Keep the two in step. */
const OUTCOME = /docket\s*#?\s*(\d{4})\b[^.]{0,120}?\b(passed|adopted|approved|failed|rejected|referred|filed|withdrawn)\b/gi;
const TALLY = /docket\s*#?\s*(\d{4})\b[^.]{0,120}?(?:yeas\s+(\d{1,2})|\b(\d{1,2})\s*(?:-|to)\s*(\d{1,2})\b)/i;
const SAME: Record<string, string> = { adopted: "passed", approved: "passed", rejected: "failed" };

export type Verdict = { is: "match" | "caught" | "unknown"; docket?: string; stated?: string; actual?: string };

/** The meeting's record for the one docket shown on the page. No tally was recorded for it. */
const RECORD: Record<string, string> = { "1391": "referred" };

/** Reads every claim, as the app does, and reports the worst: one wrong claim outranks a right one. */
export function check(answer: string): Verdict {
  const claims = new Map<string, Verdict>();
  for (const [, docket, said] of answer.matchAll(OUTCOME)) {
    if (claims.has(docket)) continue;
    const word = said.toLowerCase(), stated = SAME[word] ?? word, actual = RECORD[docket];
    claims.set(docket, { is: !actual ? "unknown" : actual === stated ? "match" : "caught", docket, stated, actual });
  }
  const all = [...claims.values()];
  return all.find((c) => c.is === "caught") ?? all.find((c) => c.is === "unknown") ?? all[0]
    ?? { is: "unknown", docket: TALLY.exec(answer)?.[1] };
}

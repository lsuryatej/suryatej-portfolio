/**
 * CivicSignal's own claim checker (agent/claims.py), rewritten for the web. Keep the two in step:
 * both must pass its tests/claim_cases.json.
 *
 * The whole claim is read, not just its outcome word. "Was not referred", "might have been referred" and
 * "was referred?" all contain "referred", and none of them says so.
 */
const DOCKET = /docket\s*(?:number\s*)?#?\s*(\d{4})\b/g;
const OUTCOME = /(^|[^\w-])(passed|adopted|approved|failed|rejected|referred(?! to as\b)|filed|withdrawn)\b/g;
const TALLY = /yeas\s+(\d{1,2})|\b(\d{1,2})\s*(?:-|to)\s*(\d{1,2})\b/;
const REACH = 120;
const SAME: Record<string, string> = { adopted: "passed", approved: "passed", rejected: "failed" };
const words = (s: string) => new Set(s.split(" "));

/* The words allowed between a docket and its outcome. Any other word makes the claim uncheckable, so "hardly referred" never matches. */
const AUX = words("is was were be been being has have had will get gets got did does");
const ADVERBS = words("then later also now already again just formally officially unanimously actually yet subsequently ultimately eventually immediately finally since successfully first indeed simply instead both");
const NEGATORS = words("not never");
const JOINS = words(", ( : - – — and but it council committee docket");
const ARTICLES = words("a an the previously any every newly");
const OPEN = words("may might could would should can shall must to or almost nearly");

/* Near a claim, these mean the sentence may not be asserting it. */
const DOUBT = /\b(?:not|never|no|nobody|none|nothing|neither|nor|without|if|whether|unless|maybe|perhaps|possibly|probably|likely|unlikely|supposedly|allegedly|reportedly|almost|nearly|hardly|barely|scarcely|rumou?red|false|untrue|incorrect|wrong|mistaken|lie|joke|joking|kidding|anything but|pretend|imagine|fake|den(?:y|ied|ies)|refused|declined|unclear|unsure|unknown)\b/;
const HARMLESS = /\b(?:no|without|without any) (?:further )?(?:objections?|opposition|debate|discussion|amendments?|comments?|changes|recommendation|(?:a )?roll[- ]call(?: vote)?)\b/g;
const TAKEN_BACK = /^(?:no|nope|not)\b|\b(?:false|untrue|not true|not correct|incorrect|wrong|lie|joke|joking|kidding|not really|never happened|not happen)\b/;
const CARRIES_ON = /^(?:(?:and|but|then|later|however|instead|actually),? )*(?:it|this)\b/;

/* Where a referral went, and the words that name a committee rather than describe it. */
const NAMED = /^ (?:back )?to (?:the |a |an )?(.*?)\bcommittee(?: (?:on|of) ([^,;.?!()]+))?/;
const NAME_ENDS = /\b(?:after|following|at|by|with|without|during|where|which|who|when|while|because|but|for (?:further|review|a|the|more|consideration)|on (?:\w+day|the \d|\d|january|february|march|april|may|june|july|august|september|october|november|december)|and (?:then|later|was|is|will|has|it|not|passed|adopted|approved|failed|rejected|filed|withdrawn))\b.*/;
const NOT_A_NAME = words("a an the and on of for to back city council council's boston committee appropriate relevant proper right standing same its s");

export type Claim = {
  docket: string;
  kind: "outcome" | "committee" | "tally";
  stated: string;
  /** "before": left open, so never judged. "after": asserted then hedged, so it can be caught but never matched. */
  doubt: "" | "before" | "after";
  /** The committee a denied referral names. */
  target: string | null;
  is: "match" | "caught" | "unknown";
};

/** The meeting's record for the one docket shown on the page. No tally was recorded for it. */
export const RECORD: Record<string, { outcome: string; committee: string }> = {
  "1391": { outcome: "referred", committee: "Committee on Labour and Economic Development" },
};

/** Lower case, one kind of apostrophe, no markdown or citations, and every "n't" written out. */
const plain = (text: string) => text.toLowerCase().replaceAll("’", "'").replace(/[*_`]|\[\d+\]/g, "").replace(/\s+/g, " ")
  .replace(/\b(?:can't|cannot|cant)\b/g, "can not").replace(/\bwon'?t\b/g, "will not").replace(/\bain'?t\b/g, "is not")
  .replace(/\b(is|was|were|has|have|had|did|does|would|could|should)n'?t\b/g, "$1 not").replace(/\bfailed to (?:be|get)\b/g, "not");
const doubts = (text: string) => DOUBT.test(text.replace(HARMLESS, " "));

/** Reads back from an outcome word. Null when it is not a verb at all, as in "the approved grant". */
function verb(link: string): { negations: number; understood: boolean; start: number } | null {
  let negations = 0, helped = false;
  for (const m of [...link.matchAll(/[a-z']+|[^\sa-z']/g)].reverse()) {
    const word = m[0];
    if (NEGATORS.has(word)) negations++;
    else if (AUX.has(word)) helped = true;
    else if (!ADVERBS.has(word)) {
      if (!helped && !negations && ARTICLES.has(word)) return null;
      return { negations, understood: !OPEN.has(word) && (helped || JOINS.has(word)), start: m.index + word.length };
    }
  }
  return { negations, understood: true, start: 0 };
}

/** The committee a referral names. "" when it went to something else, null when unsaid. */
function committee(rest: string): string | null {
  const m = NAMED.exec(rest);
  if (!m || doubts(m[1])) return /^ (?:back )?to\b/.test(rest) ? "" : null;
  const plainly = (m[1].match(/[a-z']+/g) ?? []).every((w) => NOT_A_NAME.has(w));
  return ((plainly ? "" : m[1]) || m[2] || "").replace(NAME_ENDS, "").trim() || null;
}
const nameWords = (name: string) => new Set((name.toLowerCase().replaceAll("labor", "labour").match(/[a-z']+/g) ?? []).filter((w) => !NOT_A_NAME.has(w)));
const within = (a: Set<string>, b: Set<string>) => [...a].every((w) => b.has(w));

/** Every claim one stretch of a sentence makes about one docket. */
function read(docket: string, before: string, clause: string, asked: boolean): Claim[] {
  const found: { word: string; at: number; end: number; negations: number; understood: boolean; start: number }[] = [];
  let last = 0;
  for (const m of clause.matchAll(OUTCOME)) {
    const at = m.index + m[1].length, end = at + m[2].length;
    if (at > REACH) break;
    const v = verb(clause.slice(last, at));
    if (!v) continue;
    found.push({ word: m[2], at, end, ...v, start: last + v.start });
    last = end;
  }
  // "Was referred, not passed" makes two clear claims. Neither "not" casts doubt on the other.
  let left = clause;
  for (const f of found) left = left.slice(0, f.start) + " ".repeat(f.end - f.start) + left.slice(f.end);

  const claims: Claim[] = [], is = "unknown" as const;
  for (const f of found) {
    const after = clause.slice(f.end);
    const doubt = asked || !f.understood || f.negations > 1 || doubts(before) || doubts(left.slice(0, f.start)) ? "before"
      : doubts(left.slice(f.end)) || /^,? or\b/.test(after) ? "after" : "";
    const outcome = SAME[f.word] ?? f.word, denied = f.negations === 1, name = outcome === "referred" ? committee(after) : null;
    claims.push({ docket, kind: "outcome", stated: denied ? `not ${outcome}` : outcome, doubt, target: denied ? name : null, is });
    if (name !== null && !denied) claims.push({ docket, kind: "committee", stated: name, doubt, target: null, is });
  }
  const tally = TALLY.exec(clause);
  if (tally && tally.index <= REACH) claims.push({ docket, kind: "tally", stated: String(Number(tally[1] ?? tally[2])), doubt: asked || doubts(before) || doubts(clause) ? "after" : "", target: null, is });
  return claims;
}

function judge(c: Claim): Claim["is"] {
  const record = RECORD[c.docket];
  if (!record || c.doubt === "before" || c.kind === "tally") return "unknown";
  const recorded = nameWords(record.committee);
  let agrees: boolean;
  if (c.kind === "outcome") {
    if (c.target !== null) {
      const named = nameWords(c.target);
      if (!named.size || !within(named, recorded)) return "unknown";
    }
    const denied = c.stated.startsWith("not ");
    agrees = (c.stated.replace(/^not /, "") === record.outcome) !== denied;
  } else {
    const said = nameWords(c.stated);
    agrees = within(said, recorded);
    // Sharing only some words is neither the same committee nor clearly another.
    if (!said.size || (!agrees && [...said].some((w) => recorded.has(w)))) return "unknown";
  }
  return !agrees ? "caught" : c.doubt ? "unknown" : "match";
}

/** Reads every claim, as the app does, worst first: one wrong claim outranks any number of right ones. */
export function check(answer: string): Claim[] {
  let claims: Claim[] = [], about: string | null = null;
  for (const raw of answer.replace(/([.!?;])\s+/g, "$1\n").split(/\n+/)) {
    const sentence = plain(raw).trim(), asked = sentence.endsWith("?");
    const dockets = [...sentence.matchAll(DOCKET)];
    if (!dockets.length) {
      if (about && CARRIES_ON.test(sentence)) claims.push(...read(about, "", ` ${sentence}`, asked));
      if (TAKEN_BACK.test(sentence)) claims = claims.map((c) => ({ ...c, doubt: "before" }));
      continue;
    }
    const before = sentence.slice(0, dockets[0].index);
    dockets.forEach((m, i) => claims.push(...read(m[1], before, sentence.slice(m.index + m[0].length, dockets[i + 1]?.index), asked)));
    about = new Set(dockets.map((m) => m[1])).size === 1 ? dockets[0][1] : null;
  }
  const rank = { caught: 0, unknown: 1, match: 2 };
  return claims.map((c) => ({ ...c, is: judge(c) })).sort((a, b) => rank[a.is] - rank[b.is]);
}

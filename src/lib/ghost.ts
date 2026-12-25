/**
 * A very small next-word guesser for the Ghost Text demo: it counts which word followed which in the phrases below.
 * The real app asks a language model on your Mac. The page says so.
 */
const PHRASES = `
sorry i am running late see you in ten minutes
sorry i am stuck in traffic will be there soon
sorry for the late reply i was in a meeting all day
i am on my way will reach in ten minutes
i am at home today so call me any time
i am working on it and will send it by evening
i will send it by tomorrow morning
i will call you back in five minutes
i will be there by seven in the evening
i think we should meet on friday instead
i think that is a good idea let us do it
i would like to know more about the role
i would love to talk about this next week
i want to go home and sleep
i have a question about the last report
i have been thinking about what you said
i do not know what to say
i can join the call at three if that works for you
thank you so much for your help today
thank you for the quick reply
thanks for sending this over i will take a look
thanks a lot see you tomorrow
let me know if you need anything else
let me know what you think
let me check and get back to you
let us meet at the metro station at six
let us order biryani tonight
can you send me the file when you get a chance
can you call me when you are free
can we move the meeting to next week
could you please send me the latest version
please find the report attached
please let me know if you have any questions
please call me when you reach home
where are you right now
what time are you coming home
what do you want to eat tonight
when are you coming to hyderabad
when is the next bus to charminar
how are you doing today
how long will it take to get there
hope you are doing well
hope this helps let me know if anything is unclear
good morning everyone hope you had a nice weekend
good luck with the interview tomorrow
happy birthday have a wonderful year ahead
see you at the office tomorrow morning
see you soon take care
the meeting is at three in the afternoon
the bus is late again so i will take the metro
the food was really good last night
we need to finish this by friday evening
we should go there again some time
it was great to meet you yesterday
it is raining so take an umbrella
just checking if you got my last message
looking forward to hearing from you
my phone was on silent sorry i missed your call
no problem at all take your time
are you free for a quick call tomorrow
do you want to get coffee after work
did you eat anything today
hi hope you are doing well
hello how are you doing today
this is the best biryani in hyderabad
that sounds good to me see you then
you can reach me on this number any time
dear sir please find my resume attached`.trim().split("\n").map((l) => l.split(" "));

const LOOK = 3;
const after = new Map<string, Map<string, number>>();
const seen = new Map<string, number>();
for (const p of PHRASES) p.forEach((w, i) => {
  seen.set(w, (seen.get(w) ?? 0) + 1);
  for (let n = 1; n <= LOOK; n++) {
    if (i - n < -1) break;
    const key = [...(i - n < 0 ? ["^"] : []), ...p.slice(Math.max(i - n, 0), i)].join(" ");
    const m = after.get(key) ?? new Map<string, number>();
    after.set(key, m.set(w, (m.get(w) ?? 0) + 1));
  }
});
const top = (m: Map<string, number> | undefined, starts: string) => {
  let best = "", most = 0;
  m?.forEach((n, w) => { if (w.startsWith(starts) && n > most) { best = w; most = n; } });
  return best;
};
/** The word that most often followed these, trying three words back, then two, then one. */
const next = (before: string[], starts: string, least = 1) => {
  for (let n = Math.min(LOOK, before.length); n >= least; n--) { const w = top(after.get(before.slice(-n).join(" ")), starts); if (w) return w; }
  return "";
};
const spell = (w: string) => (w === "i" ? "I" : w);

/** The grey text to show after `text`, or nothing. */
export function suggest(text: string): string {
  const tail = text.split(/[.!?\n]/).pop()!.toLowerCase().replace(/[^a-z'\s]/g, "");
  if (!tail.trim() || /[^\w\s,']$/.test(text)) return "";
  const words = ["^", ...tail.split(/\s+/).filter(Boolean)], open = !/\s$/.test(text);
  let out = "";
  if (open) {
    const part = words.pop()!;
    const whole = next(words, part) || (part.length > 1 ? top(seen, part) : "");
    if (whole && whole !== part) { out = whole.slice(part.length); words.push(whole); } else words.push(part);
  }
  for (let n = 0; n < 8; n++) {
    // Once it is under way, two words must agree, or it would run one phrase into another.
    const w = next(words, "", n ? 2 : 1);
    if (!w) break;
    out += (n || open ? " " : "") + spell(w);
    words.push(w);
  }
  return out;
}
/** The next word of a suggestion, with the space before it. */
export const word = (s: string) => /^\s*\S+/.exec(s)?.[0] ?? "";

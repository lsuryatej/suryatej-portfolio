/**
 * Jot's sums, for the note on this page. The rules are the app's own (MathExpression.swift, Units.swift and the
 * built-in rates in CurrencyRates.swift), so a line gives the same answer here as on a Mac.
 */
type Value = { n: number; unit: string | null };
type Token = { t: "num"; n: number } | { t: "id" | "word" | "op" | "call"; s: string };
type Env = Map<string, Value>;
type Node = (env: Env) => Value;

/** Thrown for anything with no answer. A hint is shown in the margin; everything else stays blank. */
class Blank extends Error {
  hint?: string;
  constructor(hint?: string) { super(); this.hint = hint; }
}

const WORDS = new Set(["to", "of", "on", "off", "in", "as", "plus", "minus"]);
const CALLS = new Set(["sqrt", "abs", "round", "floor", "ceil", "ln", "log", "min", "max"]);
const TOTALS = new Set(["total", "sum", "subtotal", "average", "avg", "mean", "count"]);

/* Units: spellings, then size against the base unit of each kind. */
const NAMES: Record<string, string> = {};
for (const row of ["m meter meters metre metres", "km kilometer kilometers kilometre kilometres", "cm centimeter centimeters", "mm millimeter millimeters", "mi mile miles", "yd yard yards", "ft foot feet", "in inch inches",
  "g gram grams", "kg kilogram kilograms", "mg milligram milligrams", "lb lbs pound pounds", "oz ounce ounces", "s sec second seconds", "min minute minutes", "h hr hour hours", "day days", "week weeks",
  "b byte bytes", "kb kilobyte kilobytes", "mb megabyte megabytes", "gb gigabyte gigabytes", "c celsius", "f fahrenheit", "k kelvin"]) {
  const all = row.split(" ");
  for (const name of all) NAMES[name] = all[0];
}
const KINDS: Record<string, Record<string, number>> = {
  length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
  mass: { g: 1, kg: 1000, mg: 0.001, lb: 453.59237, oz: 28.349523125 },
  time: { s: 1, min: 60, h: 3600, day: 86400, week: 604800 },
  data: { b: 1, kb: 1e3, mb: 1e6, gb: 1e9 },
  temperature: { c: 1, f: 1, k: 1 },
};
const RATES: Record<string, number> = { usd: 1, eur: 1.17, gbp: 1.34, jpy: 0.0067, inr: 0.0114, cad: 0.72, aud: 0.65, chf: 1.24, cny: 0.14 };
const known = (u: string) => Object.hasOwn(NAMES, u.toLowerCase()) ? NAMES[u.toLowerCase()] : null;
const kindOf = (u: string) => Object.keys(KINDS).find((k) => Object.hasOwn(KINDS[k], u)) ?? (/^\p{L}{3}$/u.test(u) ? "currency" : null);

function reconcile(a: string | null, b: string | null) {
  if (a === null || b === null) return a ?? b;
  const ka = kindOf(a), kb = kindOf(b);
  if (ka && kb && ka !== kb) throw new Blank();
  return a;
}
function aligned(l: Value, r: Value): Value {
  if (l.unit === null || r.unit === null) return r;
  const a = known(l.unit) ?? l.unit.toLowerCase(), b = known(r.unit) ?? r.unit.toLowerCase();
  if (a === b) return r;
  const ka = kindOf(a), kb = kindOf(b);
  if (!ka || !kb) return r;
  if (ka !== kb || ka === "temperature") throw new Blank();
  if (ka === "currency") throw new Blank("rates off");
  return { n: (r.n * KINDS[ka][b]) / KINDS[ka][a], unit: l.unit };
}
function convert(v: Value, raw: string): Value {
  const from = v.unit, low = raw.toLowerCase(), to = known(raw) ?? (kindOf(low) === "currency" ? low : null);
  if (from === null || to === null) throw new Blank();
  const kind = kindOf(from);
  if (!kind || kind !== kindOf(to)) throw new Blank();
  if (kind === "temperature") {
    const c = from === "f" ? ((v.n - 32) * 5) / 9 : from === "k" ? v.n - 273.15 : v.n;
    return { n: to === "f" ? (c * 9) / 5 + 32 : to === "k" ? c + 273.15 : c, unit: to };
  }
  if (kind === "currency") {
    const a = RATES[from.toLowerCase()], b = RATES[to];
    if (!a || !b) throw new Blank();
    return { n: (v.n * a) / b, unit: to };
  }
  return { n: (v.n * KINDS[kind][from]) / KINDS[kind][to], unit: to };
}

function tokens(line: string): Token[] {
  const out: Token[] = [], open: boolean[] = [];
  let i = 0;
  const take = (re: RegExp) => { re.lastIndex = i; return re.exec(line)?.[0]; };
  while (i < line.length) {
    const priced = line[i] === "$" && /\d/.test(line[i + 1] ?? "");
    if (priced) i++;
    const num = take(/(?:\d+(?:,\d{3}(?!\d))*(?:\.\d*)?|\.\d+)/y);
    if (num) {
      out.push({ t: "num", n: Number(num.replaceAll(",", "")) });
      if (priced) out.push({ t: "id", s: "usd" });
      i += num.length;
      continue;
    }
    const word = take(/[\p{L}\p{M}_][\p{L}\p{M}\p{N}_]*/uy);
    if (word) {
      const low = word.toLowerCase();
      i += word.length;
      if (CALLS.has(low) && line[i] === "(") { out.push({ t: "call", s: low }); open.push(true); i++; }
      else out.push(WORDS.has(low) ? { t: "word", s: low } : { t: "id", s: word });
      continue;
    }
    const c = line[i++];
    if ("+-*/^()=%".includes(c)) {
      if (c === "(") open.push(false);
      if (c === ")") open.pop();
      out.push({ t: "op", s: c });
    } else if (c === "," && open.at(-1)) out.push({ t: "op", s: "," });
  }
  return out;
}

function apply(op: string, l: Value, r: Value): Value {
  const raw = (a: number, b: number) => { if (op === "/" && b === 0) throw new Blank(); return op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : op === "/" ? a / b : 0; };
  if (l.unit === "%" && r.unit === "%") return { n: raw(l.n, r.n), unit: op === "*" || op === "/" ? null : "%" };
  if ((l.unit === "%" || r.unit === "%") && (op === "*" || op === "/")) {
    const [p, v] = l.unit === "%" ? [l, r] : [r, l];
    return { n: raw(v.n, p.n / 100), unit: v.unit };
  }
  const unit = reconcile(l.unit, r.unit);
  if (op === "+" || op === "-") return { n: raw(l.n, aligned(l, r).n), unit };
  if (op === "^") return { n: l.n ** r.n, unit: null };
  return { n: raw(l.n, r.n), unit: op === "/" ? l.unit : unit };
}

/** Half away from zero, on the digits as typed: round(2.345, 2) is 2.35. */
function round(n: number, digits: number) {
  const shift = (v: number, by: number) => { const [m, e = "0"] = String(v).split("e"); return Number(`${m}e${Number(e) + by}`); };
  return Math.sign(n) * shift(Math.round(shift(Math.abs(n), digits)), -digits);
}
function call(name: string, a: Value[]): Value {
  const [x, y] = a;
  if (name === "min" || name === "max") return a.slice(1).reduce((best, next) => {
    const unit = reconcile(best.unit, next.unit), v = aligned(best, next).n;
    return { n: Math[name](v, best.n), unit };
  }, x);
  if (name === "round" && a.length === 2) {
    if (y.unit !== null || !Number.isInteger(y.n) || Math.abs(y.n) > 15) throw new Blank();
    return { n: round(x.n, y.n), unit: x.unit };
  }
  if (a.length !== 1) throw new Blank();
  if (name === "sqrt" || name === "ln" || name === "log") {
    if (x.unit !== null || x.n < 0 || (name !== "sqrt" && x.n === 0)) throw new Blank();
    return { n: name === "sqrt" ? Math.sqrt(x.n) : name === "ln" ? Math.log(x.n) : Math.log10(x.n), unit: null };
  }
  return { n: name === "round" ? round(x.n, 0) : name === "abs" ? Math.abs(x.n) : name === "floor" ? Math.floor(x.n) : Math.ceil(x.n), unit: x.unit };
}

/** A line of sums, or null when the line is only words. */
function parse(line: string): Node | null {
  const all = tokens(line);
  let i = 0, deep = 0, sums = false;
  const at = (t: Token["t"], ...s: string[]) => { const k = all[i]; return !!k && k.t === t && (k.t === "num" || !s.length || s.includes(k.s)); };
  const eat = (t: Token["t"], ...s: string[]) => { if (!at(t, ...s)) return null; const k = all[i++]; return k.t === "num" ? "" : k.s; };
  const fail = (): never => { throw new Blank(); };
  const name = () => eat("id") ?? fail();
  const nest = <T,>(f: () => T) => { if (deep >= 256) fail(); deep++; try { return f(); } finally { deep--; } };
  /** A node, and the bare percentage inside it when it is one, which "50 + 20%" needs. */
  type Part = { run: Node; percent?: Node };
  const adjust = (p: Part, base: Part, sign: number): Part => { sums = true; const by = p.percent ?? p.run; return { run: (e) => { const a = by(e), b = base.run(e); return { n: b.n + sign * b.n * (a.n / 100), unit: b.unit }; } }; };
  const two = (op: string, l: Part, r: Part): Part => { sums = true; return { run: (e) => { const a = finite(l.run(e)); return apply(op, a, finite(r.run(e))); } }; };

  const primary = (): Part => {
    const k = all[i++];
    if (!k) return fail();
    if (k.t === "num") { const unit = eat("id"); return { run: () => ({ n: k.n, unit }) }; }
    if (k.t === "id") return { run: (e) => e.get(k.s.toLowerCase()) ?? (k.s.toLowerCase() === "pi" ? { n: Math.PI, unit: null } : fail()) };
    if (k.t === "op" && k.s === "(") return nest(() => { const inner = whole(); if (eat("op", ")") === null) fail(); return inner; });
    if (k.t === "call") return nest(() => {
      const args = [converted()];
      while (eat("op", ",") !== null) args.push(converted());
      if (eat("op", ")") === null) fail();
      sums = true;
      return { run: (e) => call(k.s, args.map((a) => finite(a.run(e)))) };
    });
    return fail();
  };
  const percent = (): Part => {
    const left = primary();
    if (eat("op", "%") === null) return left;
    sums = true;
    if (eat("word", "of") !== null) { const of = nest(times); return { run: (e) => { const p = left.run(e), v = of.run(e); return { n: v.n * (p.n / 100), unit: v.unit }; } }; }
    return { run: (e) => ({ n: left.run(e).n, unit: "%" }), percent: left.run };
  };
  const unary = (): Part => {
    if (eat("op", "-") !== null) { const v = nest(unary); sums = true; return { run: (e) => { const x = v.run(e); return { n: -x.n, unit: x.unit }; } }; }
    const left = percent();
    return eat("op", "^") !== null ? two("^", left, nest(unary)) : left;
  };
  const times = (): Part => { let left = unary(); for (let op; (op = eat("op", "*", "/")) !== null;) left = two(op, left, unary()); return left; };
  const plus = (): Part => {
    let left = times();
    for (;;) {
      const word = eat("word", "on", "off");
      if (word) { left = adjust(left, times(), word === "on" ? 1 : -1); continue; }
      const op = eat("op", "+", "-") ?? eat("word", "plus", "minus");
      if (op === null) return left;
      const add = op === "+" || op === "plus", right = times();
      left = right.percent && !left.percent ? adjust(right, left, add ? 1 : -1) : two(add ? "+" : "-", left, right);
    }
  };
  const converted = (): Part => {
    const left = plus();
    if (eat("word", "to", "in", "as") === null) return left;
    const unit = name();
    sums = true;
    return { run: (e) => convert(finite(left.run(e)), unit) };
  };
  const whole = (): Part => {
    const next = all[i + 1];
    if (!(at("id") && next?.t === "op" && next.s === "=")) return converted();
    const to = name().toLowerCase();
    i++;
    const v = converted();
    sums = true;
    return { run: (e) => { const x = finite(v.run(e)); e.set(to, x); return x; } };
  };
  try {
    const { run } = whole();
    return i === all.length && (sums || (all.length === 1 && all[0].t === "id")) ? run : null;
  } catch { return null; }
}
const finite = (v: Value) => { if (!Number.isFinite(v.n)) throw new Blank(); return v; };

const show = ({ n, unit }: Value) => {
  let s = (Math.abs(n) < 1e21 ? n.toFixed(4) : `${BigInt(n)}.0`).replace(/\.?0+$/, "");
  if (s === "-0") s = "0";
  return s + (unit === "%" ? "%" : unit ? ` ${unit}` : "");
};
/** A line that is only an amount: it shows nothing itself but counts towards a total. */
function amount(line: string): Value | null {
  if (!/^[\p{L}\p{M}\d.,$€£¥₹ \t]*$/u.test(line)) return null;
  const [n, u, more] = tokens(line);
  if (n?.t !== "num" || more) return null;
  if (!u) return { n: n.n, unit: null };
  return u.t === "id" && (known(u.s) || Object.hasOwn(RATES, u.s.toLowerCase())) ? { n: n.n, unit: u.s } : null;
}
const totalWord = (line: string) => { const w = line.trim().replace(/[:=]$/, "").trim().toLowerCase(); return TOTALS.has(w) ? w : null; };

type Group = { values: Value[]; hint?: string; hints: number };
function summed(word: string, { values, hint, hints }: Group) {
  if (word === "count") return values.length + hints ? String(values.length + hints) : "";
  if (hint) return hint;
  if (!values.length) return "";
  const sum = values.reduce((a, b) => apply("+", a, b));
  return show(finite(["average", "avg", "mean"].includes(word) ? { n: sum.n / values.length, unit: sum.unit } : sum));
}

/** What the margin shows beside each line of a note. */
export function margin(note: string): string[] {
  const env: Env = new Map();
  const fresh = (): Group => ({ values: [], hints: 0 });
  let group = fresh(), above: Group | null = null, closed = false;
  return note.split("\n").map((line) => {
    if (!line.trim()) {
      if (!closed && (group.values.length || group.hints)) above = group;
      group = fresh(); closed = false;
      return "";
    }
    const word = totalWord(line);
    try {
      if (word && !env.has(word)) {
        if (!group.values.length && !group.hints && above) group = above;
        above = null; closed = true;
        return summed(word, group);
      }
      above = null;
      if (closed) { group = fresh(); closed = false; }
      const run = parse(word ?? line);
      if (!run) { const v = amount(line); if (v) group.values.push(v); return ""; }
      const v = finite(run(env));
      group.values.push(v);
      return show(v);
    } catch (e) {
      const hint = e instanceof Blank ? e.hint : undefined;
      if (hint && !closed) { group.hint ??= hint; group.hints++; }
      return hint ?? "";
    }
  });
}

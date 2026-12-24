import table from "./hyderabad.json";

/**
 * The opening map: Hyderabad's roads, and how far each place is in minutes from fourteen starting points at 9 am.
 * The file is made by scripts/export-city.ts from the Elastic Hyderabad project.
 */
export const START = table.from;
export const PLACES = table.places;
export const minutesBetween = (from: number, place: number) => table.minutes[from][place];

/** Kilometres drawn per minute of travel, as in the full project. */
const KM_PER_MIN = 0.2;
export const ringKm = (minutes: number) => minutes * KM_PER_MIN;

export const enum Line { Big, Small, River, Lake, Metro }

/** Where each point sits in the table of distances: which rays and rings it lies between, and how far along. */
interface Spots { d: Float32Array; near: Uint16Array; next: Uint16Array; ring: Uint16Array; f: Float32Array; g: Float32Array }

export interface City {
  lines: { kind: Line; from: number; to: number }[];
  points: Float32Array;
  /** Moves true positions to where travel time puts them, measured from starting point `o`, in km. */
  place(o: number, xy: Float32Array, byTime: boolean): Float32Array;
  /** The same from Charminar, at any half hour of the day or between two of them. Writes into `out`. */
  through(day: Uint16Array, xy: Float32Array): (step: number, out: Float32Array) => void;
}

let once: Promise<City> | null = null;
/** Read once, however many maps are on the page. */
export const loadCity = () => (once ??= read().catch((e) => { once = null; throw e; }));

async function read(): Promise<City> {
  const res = await fetch("/hyderabad.bin");
  if (!res.ok) throw new Error(`Map file: ${res.status}`);
  const buf = await res.arrayBuffer();
  const [nLines, nPoints, , rays, rings] = new Uint32Array(buf, 0, 5);
  let at = 20;
  const radius = new Float32Array(buf, at, rings);
  at += rings * 4;
  const lengths = new Uint16Array(buf, at, nLines);
  at += (nLines + (nLines % 2)) * 2;
  const metres = new Int16Array(buf, at, nPoints * 2);
  at += nPoints * 4;
  const warps = new Uint16Array(buf, at);

  const lines: City["lines"] = [];
  let p = 0;
  for (const packed of lengths) {
    const n = packed & 0xfff;
    lines.push({ kind: packed >> 12, from: p, to: p + n });
    p += n;
  }

  const last = rings - 1;
  const reach = radius[last];
  const locate = (o: number, xy: Float32Array): Spots => {
    const n = xy.length / 2;
    const q: Spots = { d: new Float32Array(n * 2), near: new Uint16Array(n), next: new Uint16Array(n), ring: new Uint16Array(n), f: new Float32Array(n), g: new Float32Array(n) };
    const { x: ox, y: oy } = PLACES[o];
    for (let i = 0; i < n; i++) {
      const dx = xy[i * 2] - ox, dy = xy[i * 2 + 1] - oy, r = Math.hypot(dx, dy);
      if (r < 1e-6) continue;
      let k = Math.min(Math.floor(Math.sqrt(Math.min(r / reach, 1)) * last), last - 1);
      while (k > 0 && radius[k] > r) k--;
      while (k < last - 1 && radius[k + 1] < r) k++;
      const turn = ((Math.atan2(dy, dx) / (2 * Math.PI) + 1) % 1) * rays;
      q.d[i * 2] = dx / r; q.d[i * 2 + 1] = dy / r;
      q.ring[i] = k; q.g[i] = Math.min((r - radius[k]) / (radius[k + 1] - radius[k]), 1);
      q.near[i] = Math.floor(turn) % rays; q.next[i] = (q.near[i] + 1) % rays; q.f[i] = turn - Math.floor(turn);
    }
    return q;
  };
  /** Kilometres drawn for point `i`, from the table that starts at `base`. */
  const far = (q: Spots, table: Uint16Array, base: number, i: number) => {
    const a = base + q.ring[i] * rays, b = a + rays, f = q.f[i], g = q.g[i], m = q.near[i], n = q.next[i];
    return (table[a + m] * (1 - f) + table[a + n] * f) * (1 - g) + (table[b + m] * (1 - f) + table[b + n] * f) * g;
  };

  return {
    lines,
    points: Float32Array.from(metres, (m) => m / 1000),
    place(o, xy, byTime) {
      const { x: ox, y: oy } = PLACES[o];
      const out = new Float32Array(xy.length);
      if (!byTime) { for (let i = 0; i < xy.length; i += 2) { out[i] = xy[i] - ox; out[i + 1] = xy[i + 1] - oy; } return out; }
      const q = locate(o, xy);
      for (let i = 0; i < xy.length / 2; i++) {
        const km = far(q, warps, o * rays * rings, i) / 1000;
        out[i * 2] = q.d[i * 2] * km; out[i * 2 + 1] = q.d[i * 2 + 1] * km;
      }
      return out;
    },
    through(day, xy) {
      const q = locate(START.indexOf("Charminar"), xy), size = rays * rings, steps = day.length / size;
      return (step, out) => {
        const h = Math.min(Math.floor(step), steps - 2), t = step - h;
        for (let i = 0; i < xy.length / 2; i++) {
          const km = (far(q, day, h * size, i) * (1 - t) + far(q, day, (h + 1) * size, i) * t) / 100;
          out[i * 2] = q.d[i * 2] * km; out[i * 2 + 1] = q.d[i * 2 + 1] * km;
        }
      };
    },
  };
}

const RAYS = 90, RINGS = 48;
/** Every half hour from 6 am to 11:30 pm, seen from Charminar. Stored as the change from the half hour before. */
export async function loadDay(): Promise<Uint16Array> {
  const res = await fetch("/media/hyderabad-day.dat");
  if (!res.ok || !res.body) throw new Error(`Day file: ${res.status}`);
  const d = new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const n = d.length / 2, size = RAYS * RINGS, out = new Uint16Array(n);
  for (let i = 0; i < n; i++) {
    const z = d[i] | (d[i + n] << 8), v = (z >> 1) ^ -(z & 1);
    out[i] = v + (i >= size ? out[i - size] : i >= RAYS ? out[i - RAYS] : 0);
  }
  return out;
}

export const span = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ""}`);

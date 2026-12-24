/**
 * Makes public/hyderabad.bin and src/lib/hyderabad.json for the opening map, from the Elastic Hyderabad repository.
 * Copy into that repository as web/tests/export.test.ts, set OUT to this repository, and run `npx vitest run tests/export.test.ts`.
 * Every number is what that app computes: bus, metro and walking at 9 am, averaged over three departures.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { it } from 'vitest'
import { SAMPLES } from '../src/core/clock'
import { Field, ON_FOOT } from '../src/core/field'
import { ACCESS_KM, WALK_PACE } from '../src/core/plane'
import { Raptor } from '../src/core/raptor'
import { loadTimetable } from '../src/core/timetable'
import { RAYS, RINGS, radialWarp } from '../src/core/warp'

const OUT = process.env.OUT!
const buf = (f: string) => { const b = readFileSync(`public/data/${f}`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer }
const FROM = ['Charminar', 'Golconda Fort', 'Secunderabad', 'HITEC City', 'Gachibowli', 'Ameerpet', 'Kukatpally', 'Miyapur', 'LB Nagar', 'Uppal', 'Mehdipatnam', 'Dilsukhnagar', 'Alwal', 'Shamshabad']
const LABELS = [...FROM, 'Jubilee Hills', 'Banjara Hills', 'Koti', 'Begumpet', 'Falaknuma', 'ECIL', 'Patancheru']
const DEPART = 9 * 3600

function thin(p: number[][], tol: number): number[][] {
  if (p.length < 3) return p
  const [a, b] = [p[0], p[p.length - 1]]
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  let far = 0, at = 0
  for (let i = 1; i < p.length - 1; i++) {
    const d = len < 1e-9 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / len
    if (d > far) { far = d; at = i }
  }
  return far <= tol ? [a, b] : [...thin(p.slice(0, at + 1), tol).slice(0, -1), ...thin(p.slice(at), tol)]
}
/** A long straight line must still bend, so no gap is wider than 0.6 km. */
const fill = (p: number[][]) => p.flatMap((q, i) => { if (!i) return [q]; const a = p[i - 1], n = Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 0.6); return Array.from({ length: n }, (_, k) => [a[0] + (q[0] - a[0]) * (k + 1) / n, a[1] + (q[1] - a[1]) * (k + 1) / n]) })

it('exports', () => {
  const tt = loadTimetable(buf('timetable.bin'))
  const raptor = new Raptor(tt)
  const field = new Field((x, y, f) => raptor.near.each(x, y, ACCESS_KM, f))
  const places: { n: string; x: number; y: number }[] = JSON.parse(readFileSync('public/data/places.json', 'utf8'))
  const at = (n: string) => places.find((p) => p.n === n)!

  const city = buf('city.bin')
  const [, , nLines, nPoints] = new Uint32Array(city, 0, 4)
  const first = new Uint32Array(city, 16, nLines + 1)
  const kinds = new Uint8Array(city, 16 + (nLines + 1) * 4, nLines)
  const metres = new Int16Array(city, 16 + (nLines + 1) * 4 + Math.ceil(nLines / 4) * 4, nPoints * 2)
  // Classes: 0 big roads, 1 smaller roads, 2 river, 3 lake, 4 metro.
  const cls = [0, 0, 1, -1, 2, 3, 4, 4, 4, -1]
  const lines: { k: number; p: number[][] }[] = []
  for (let l = 0; l < nLines; l++) {
    const k = cls[kinds[l]]
    if (k < 0) continue
    const p = Array.from({ length: first[l + 1] - first[l] }, (_, i) => [metres[(first[l] + i) * 2] / 1000, metres[(first[l] + i) * 2 + 1] / 1000])
    if (k === 3 && Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) < 0.5) continue
    if (p.length > 1) lines.push({ k, p: fill(thin(p, 0.05)) })
  }
  lines.sort((a, b) => a.k - b.k)
  const count = lines.reduce((n, l) => n + l.p.length, 0)
  const [A, R] = [RAYS / 2, RINGS / 2]
  const head = new Uint32Array([lines.length, count, FROM.length, A, R])
  const lens = new Uint16Array(lines.length + (lines.length % 2)); lines.forEach((l, i) => { lens[i] = l.k << 12 | l.p.length })
  const pts = Int16Array.from(lines.flatMap((l) => l.p.flatMap((q) => [Math.round(q[0] * 1000), Math.round(q[1] * 1000)])))
  const warps = new Uint16Array(FROM.length * A * R)
  const minutes: number[][] = []
  FROM.forEach((n, o) => {
    const { x, y } = at(n)
    const runs = SAMPLES.map((s) => ({ depart: DEPART + s, ride: Float32Array.from(raptor.run(x, y, DEPART + s)) }))
    const grid = field.minutes(x, y, runs)
    const w = radialWarp((dx, dy) => Field.at(grid, x, y, x + dx, y + dy, ON_FOOT))
    for (let i = 0; i < R; i++) for (let a = 0; a < A; a++) warps[o * A * R + i * A + a] = Math.round(w[Math.round(i * (RINGS - 1) / (R - 1)) * RAYS + a * 2] * 1000)
    minutes.push(LABELS.map((l) => { const q = at(l); let sum = 0; for (const { depart, ride } of runs) { let t = Math.hypot(q.x - x, q.y - y) * WALK_PACE; raptor.near.each(q.x, q.y, ACCESS_KM, (s, km) => { t = Math.min(t, ride[s] + km * WALK_PACE - depart) }); sum += t } return Math.round(sum / runs.length / 60) }))
  })
  // Ring radii are uneven after halving, so they are written out rather than recomputed.
  const rings = Float32Array.from({ length: R }, (_, i) => 72 * (Math.round(i * (RINGS - 1) / (R - 1)) / (RINGS - 1)) ** 2)
  writeFileSync(`${OUT}/public/hyderabad.bin`, Buffer.concat([head, rings, lens, pts, warps].map((v) => Buffer.from(v.buffer, v.byteOffset, v.byteLength))))
  writeFileSync(`${OUT}/src/lib/hyderabad.json`, JSON.stringify({ from: FROM, places: LABELS.map((n) => ({ n, x: +at(n).x.toFixed(2), y: +at(n).y.toFixed(2) })), minutes }))
  console.log(lines.length, count, minutes[0])
})

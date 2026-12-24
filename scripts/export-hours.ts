/**
 * Makes public/media/hyderabad-day.dat and src/lib/hours.json: Hyderabad from Charminar, every half hour from 6 am to 11:30 pm.
 * Copy into the Elastic Hyderabad repository as web/tests/export-hours.test.ts, set OUT to this repository, and run
 * `npx vitest run tests/export-hours.test.ts`. Run export-city.ts first: this reads its list of places.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { it } from 'vitest'
import { SAMPLES } from '../src/core/clock'
import { Field, ON_FOOT } from '../src/core/field'
import { ACCESS_KM, WALK_PACE } from '../src/core/plane'
import { Raptor } from '../src/core/raptor'
import { loadTimetable } from '../src/core/timetable'
import { RAYS, RINGS, radialWarp } from '../src/core/warp'
const OUT = process.env.OUT!
const buf = (f: string) => { const b = readFileSync(`public/data/${f}`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer }
it('hours', () => {
  const raptor = new Raptor(loadTimetable(buf('timetable.bin')))
  const field = new Field((x, y, f) => raptor.near.each(x, y, ACCESS_KM, f))
  const places: { n: string; x: number; y: number }[] = JSON.parse(readFileSync('public/data/places.json', 'utf8'))
  const at = (n: string) => places.find((p) => p.n === n)!
  const LABELS = JSON.parse(readFileSync(`${OUT}/src/lib/hyderabad.json`, 'utf8')).places.map((p: { n: string }) => p.n) as string[]
  const { x, y } = at('Charminar'), [A, R] = [RAYS / 2, RINGS / 2], N = 36
  const warps = new Uint16Array(N * A * R), minutes: number[][] = []
  for (let h = 0; h < N; h++) {
    const D = 6 * 3600 + h * 1800
    const runs = SAMPLES.map((s) => ({ depart: D + s, ride: Float32Array.from(raptor.run(x, y, D + s)) }))
    const grid = field.minutes(x, y, runs), w = radialWarp((dx, dy) => Field.at(grid, x, y, x + dx, y + dy, ON_FOOT))
    for (let i = 0; i < R; i++) for (let a = 0; a < A; a++) warps[h * A * R + i * A + a] = Math.round(w[Math.round(i * (RINGS - 1) / (R - 1)) * RAYS + a * 2] * 100)
    minutes.push(LABELS.map((l) => { const q = at(l); let sum = 0; for (const { depart, ride } of runs) { let t = Math.hypot(q.x - x, q.y - y) * WALK_PACE; raptor.near.each(q.x, q.y, ACCESS_KM, (s, km) => { t = Math.min(t, ride[s] + km * WALK_PACE - depart) }); sum += t } return Math.round(sum / runs.length / 60) }))
  }
  // each hour as the change from the one before; low bytes first, then high ones
  const d = new Uint8Array(warps.length * 2), n = A * R
  for (let i = 0; i < warps.length; i++) { const v = warps[i] - (i >= n ? warps[i - n] : i >= A ? warps[i - A] : 0), z = (v << 1) ^ (v >> 31); d[i] = z & 255; d[i + warps.length] = z >> 8 }
  const gz = gzipSync(d, { level: 9 }); writeFileSync(`${OUT}/public/media/hyderabad-day.dat`, gz)
  writeFileSync(`${OUT}/src/lib/hours.json`, JSON.stringify(minutes))
}, 100000)

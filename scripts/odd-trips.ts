/**
 * The odd journeys quoted in the Elastic Hyderabad case study. Copy into that repository as web/tests/odd-trips.test.ts, then:
 * `OUT=trips.txt npx vitest run tests/odd-trips.test.ts`
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { it } from 'vitest'
import { SAMPLES } from '../src/core/clock'
import { ACCESS_KM, WALK_PACE } from '../src/core/plane'
import { Raptor } from '../src/core/raptor'
import { Drive, loadRoads, sidePace } from '../src/core/roads'
import { loadTimetable } from '../src/core/timetable'
import { streetKmh } from '../src/core/traffic'
type P = { n: string; x: number; y: number; r: number }
const buf = (f: string) => { const b = readFileSync(`public/data/${f}`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer }
it('odd trips', () => {
  const raptor = new Raptor(loadTimetable(buf('timetable.bin'))), drive = new Drive(loadRoads(buf('roads.bin'))), out: string[] = []
  const places: P[] = JSON.parse(readFileSync('public/data/places.json', 'utf8')), at = (n: string) => places.find((p) => p.n === n)!
  const km = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y), foot = (a: P, b: P) => Math.round((km(a, b) * WALK_PACE) / 60)
  const from = (a: P, hour: number) => {
    const runs = SAMPLES.map((s) => ({ d: hour * 3600 + s, ride: Float32Array.from(raptor.run(a.x, a.y, hour * 3600 + s)) }))
    return (b: P) => Math.round(runs.reduce((sum, { d, ride }) => { let t = km(a, b) * WALK_PACE; raptor.near.each(b.x, b.y, ACCESS_KM, (s, far) => { t = Math.min(t, ride[s] + far * WALK_PACE - d) }); return sum + t }, 0) / runs.length / 60)
  }
  const car = (a: P, b: P, hour: number) => { const v = streetKmh((hour % 24) * 3600), ride = drive.run(a.x, a.y, v); let t = Infinity; drive.reach(b.x, b.y, (s, far) => { t = Math.min(t, ride[s] + far * sidePace(v)) }); return Math.round(t / 60) }
  for (const [f, t, ...hours] of [['Charminar', 'Golconda Fort', 9], ['Charminar', 'HITEC City', 9], ['HITEC City', 'LB Nagar', 9], ['HITEC City', 'Bowrampet', 9], ['Kishan Bagh', 'Khilwat', 9], ['Miyapur', 'LB Nagar', 9, 18], ['HITEC City', 'Jubilee Hills', 9, 24]] as [string, string, ...number[]][])
    for (const h of hours) out.push(`${f} to ${t}, ${km(at(f), at(t)).toFixed(1)} km, ${h}:00: ${from(at(f), h)(at(t))} min, car ${car(at(f), at(t), h)}, on foot ${foot(at(f), at(t))}`)
  for (const h of [9, 23]) { const go = from(at('HITEC City'), h); out.push(`HITEC City, ${h}:00: ${places.filter((p) => go(p) <= 60).length} of ${places.length} places within an hour`) }
  const known = places.filter((p) => p.r <= 1)
  let near = 0, walk = 0
  for (const a of known) { const go = from(a, 9); for (const b of known) if (a !== b && km(a, b) <= 3) { near++; if (go(b) >= foot(a, b) - 1) walk++ } }
  out.push(`${known.length} known places: walking is as quick for ${walk} of ${near} trips up to 3 km at 9:00`)
  writeFileSync(process.env.OUT!, out.join('\n'))
}, 100000)

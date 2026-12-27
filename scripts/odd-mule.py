"""Who Mule's detectives freeze by mistake over 240 ordinary games. Copy into the Mule repository as lab/odd_mule.py, then: cd lab && uv run python odd_mule.py"""
import numpy as np
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from mule import red
from mule.town import KINDS, build, HISTORY
from mule.rings import play
def job(a):
    seed, p, luck = a
    t = build(seed); g = play(t, p, np.random.default_rng(luck), HISTORY, red.LOOT, detector=red._alarm, warrants=2)
    who = [(d - HISTORY, t.oddities.get(x, "nothing special"), KINDS[t.kind[x]]) for d, x in g.innocent]
    return who, Counter(t.oddities.values()), len(g.frozen), len(g.joined), g.out, [d - HISTORY for d in g.frozen.values()], Counter(KINDS[k] for k in t.kind)
if __name__ == "__main__":
    for name in ("hound-0", "clerk+neighbours", "rulebook"):
        r = np.random.default_rng(7); ps = red.ordinary(240)
        jobs = [(4_000_000 + i, ps[i], int(r.integers(1 << 31))) for i in range(240)]
        with ProcessPoolExecutor(8, initializer=red._start, initargs=(red.CACHE.parent / f"{name}.pkl", 2)) as ex: got = list(ex.map(job, jobs, chunksize=4))
        frozen, have, kinds, allk, day, gd = Counter(), Counter(), Counter(), Counter(), Counter(), Counter()
        for who, h, f, j, out, g, k in got:
            have.update(h); allk.update(k); gd.update(g)
            for d, w, kk in who: frozen[w] += 1; kinds[kk] += 1; day[d] += 1
        n = sum(frozen.values())
        print("\n==", name, "innocent per game", n / 240, "guilty frozen", np.mean([g[2] for g in got]).round(2), "of joined", np.mean([g[3] for g in got]).round(2), "out", np.mean([g[4] for g in got]).round())
        print(" by night innocent", [day[i] for i in range(8)], "guilty", [gd[i] for i in range(8)])
        for w, c in frozen.most_common(14): print(f"  {w}: {c} ({c/n*100:.0f}%)" + (f", {c/have[w]*100:.1f}% of all such people" if have[w] else ""))
        print("  kinds", {k: f"{c/allk[k]*100:.1f}%" for k, c in kinds.most_common()})

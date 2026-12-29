"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { MOVES, clamp, ease, part, useStage } from "@/lib/stage";

/** A real day from Kal Kya: its eight pages, the three that were in the top ten, and the three the model chose. */
const DAY = {
  number: 19, week: "Thursday", month: "November 2026",
  pages: [
    ["Daniel Craig", "English actor"], ["Godzilla Minus Zero", "2026 Japanese film"], ["Adipurush", "2023 Indian film"], ["Bigg Boss (Hindi) season 20", "Reality show"],
    ["Grand Theft Auto VI", "2026 video game"], ["Sonia Gandhi", "Indian politician"], ["Ananya Birla", "Singer and entrepreneur"], ["Kumar Mangalam Birla", "Indian industrialist"],
  ],
  right: [4, 6, 7], machine: [4, 3, 5],
};
const PICKS = 3, hits = (of: number[]) => of.filter((i) => DAY.right.includes(i)).length;
/** Pages between the cover and the day you play. */
const LOOSE = [["16", "Monday"], ["17", "Tuesday"], ["18", "Wednesday"]];
/** When each sheet comes away, as shares of the scroll. The cover goes first. */
const GOES = [[0.1, 0.42], [0.34, 0.56], [0.46, 0.68], [0.58, 0.8]];

/** "कल क्या?" as a shape, so a whole Hindi font is not loaded for six letters. */
const Kal = () => <svg className="tear-kal" viewBox="-43 -1305 6190 1335" role="img" aria-label="Kal kya? in Hindi"><path d="M-28 -1063H1402L1388 -1305H-43ZM55 -486Q55 -289 120 -203Q186 -116 312 -116Q372 -116 414 -137Q456 -157 482 -195Q508 -234 520 -287H553L535 -473Q530 -428 507 -404Q485 -379 446 -379Q402 -379 382 -407Q361 -436 361 -504V-567Q361 -635 381 -665Q401 -695 445 -695Q454 -695 458 -695Q463 -695 473 -693L455 -944Q436 -951 409 -954Q383 -958 352 -958Q202 -958 128 -866Q55 -774 55 -574ZM1308 -588Q1308 -784 1243 -871Q1179 -958 1057 -958Q997 -958 954 -938Q912 -917 886 -879Q861 -841 849 -786H816L834 -600Q838 -645 861 -670Q884 -695 921 -695Q965 -695 984 -664Q1002 -633 1002 -564V-507Q1002 -437 985 -408Q967 -379 923 -379Q915 -379 908 -379Q901 -380 894 -381L913 -130Q932 -124 958 -120Q984 -116 1017 -116Q1167 -116 1237 -208Q1308 -300 1308 -501ZM839 -1153H530V-1H839ZM2531 -1152H2222V0H2531ZM2196 -1063H2659L2644 -1305H2182ZM1331 -1063H2647L2632 -1305H1316ZM1731 -917Q1577 -917 1494 -821Q1411 -725 1411 -545Q1411 -418 1440 -290Q1469 -162 1535 0H1860V-2Q1786 -168 1753 -287Q1721 -406 1721 -523Q1721 -586 1736 -617Q1751 -648 1786 -648Q1819 -648 1832 -623Q1844 -597 1846 -528L1855 -239H2106L2114 -526Q2115 -600 2130 -624Q2144 -648 2174 -648Q2195 -648 2208 -636Q2221 -623 2228 -602L2259 -875Q2240 -895 2215 -906Q2189 -917 2150 -917Q2078 -917 2033 -881Q1988 -845 1971 -777H1962Q1940 -844 1886 -881Q1831 -917 1731 -917ZM4869 -1152H4560V0H4869ZM4534 -1063H4997L4982 -1305H4520ZM3858 -1305 3872 -1063H4897L4882 -1305ZM4380 -1098H4072Q4095 -1071 4105 -1035Q4114 -1000 4114 -937V-893Q4114 -842 4102 -808Q4089 -774 4060 -757Q4030 -740 3978 -740H3956L4070 -522L4126 -524Q4293 -529 4359 -603Q4424 -676 4424 -825V-886Q4424 -968 4415 -1015Q4405 -1063 4380 -1098ZM3955 -543V-522Q3955 -319 4042 -228Q4129 -136 4285 -136Q4410 -136 4470 -188Q4531 -239 4550 -325H4584L4569 -536Q4560 -478 4524 -441Q4488 -403 4401 -403Q4348 -403 4315 -417Q4282 -432 4266 -461Q4250 -490 4250 -533V-663L3956 -740Q3956 -686 3955 -638Q3955 -590 3955 -543ZM2929 -1063H3909L3894 -1305H2914ZM3487 0H3796V-1155H3487ZM3012 -486Q3012 -289 3077 -203Q3143 -116 3269 -116Q3329 -116 3371 -137Q3413 -157 3439 -195Q3465 -234 3477 -287H3510L3492 -473Q3487 -428 3464 -404Q3442 -379 3403 -379Q3359 -379 3339 -407Q3318 -436 3318 -504V-567Q3318 -635 3338 -665Q3358 -695 3402 -695Q3411 -695 3415 -695Q3420 -695 3430 -693L3412 -944Q3393 -951 3366 -954Q3340 -958 3309 -958Q3159 -958 3085 -866Q3012 -774 3012 -574ZM4057 -658Q4046 -759 4009 -806Q3972 -853 3901 -853Q3856 -853 3827 -835Q3798 -818 3784 -790L3789 -508Q3794 -551 3818 -573Q3841 -595 3878 -595Q3912 -595 3934 -577Q3956 -559 3963 -519ZM5348 0V-1152H5039V0ZM5476 -1063 5462 -1305H4911L4926 -1063Z" /><path transform="translate(5530)" d="M257 -442 136 -401V-710L182 -727Q226 -745 249 -765Q272 -785 281 -813Q289 -840 289 -882V-904Q289 -960 263 -991Q237 -1022 173 -1022Q133 -1022 95 -1011Q57 -1000 19 -982L49 -1249Q77 -1263 114 -1275Q151 -1286 194 -1293Q238 -1301 287 -1301Q450 -1301 527 -1208Q604 -1116 604 -956V-888Q604 -764 567 -680Q531 -596 454 -540Q378 -484 257 -442ZM238 28Q154 28 114 -19Q75 -67 75 -154V-170Q75 -256 114 -304Q154 -353 238 -353Q319 -353 360 -304Q401 -256 401 -170V-154Q401 -67 360 -19Q319 28 238 28Z" /></svg>;

function Ring({ n }: { n: number }) {
  const a = [2, 5, 3, 6][n % 4], b = [94, 97, 95, 92][n % 4];
  return <svg className="tear-ring" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d={`M ${20 + a * 4} ${12 + a} C 90 ${a - 4}, 190 ${a}, 196 48 S 120 ${b + 2}, 60 ${b} S -4 70, 6 40 S 70 ${a + 3}, ${130 + a * 3} ${a + 8}`} /></svg>;
}

/** One playable page. Showing the answers tears it off, and the same day is underneath with the answers on it. */
export function Day({ play }: { play: string }) {
  const [picks, setPicks] = useState<number[]>([]), [shown, setShown] = useState(false), [torn, setTorn] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (shown) title.current?.focus({ preventScroll: true }); }, [shown]);
  const pick = (i: number) => setPicks((p) => p.includes(i) ? p.filter((x) => x !== i) : p.length < PICKS ? [...p, i] : p);
  const left = PICKS - picks.length, you = hits(picks);

  const sheet = (open: boolean, real = true) => (
    <>
      <p className="tear-date"><b>{DAY.number}</b><span><strong>{DAY.week}</strong>{DAY.month}</span></p>
      <div className="tear-ask">
        <h3 ref={real ? title : undefined} tabIndex={-1}>{open ? <><span>You got {you} of 3.</span> <span>The computer got {hits(DAY.machine)}.</span></> : "Which three was India reading that day?"}</h3>
        <p>{open ? "Grand Theft Auto VI came out that day, and was India’s third most-read page." : "Three of these Wikipedia pages were in India’s top 10 most-read. Tap your three."}</p>
        <ul>
          {DAY.pages.map(([name, about], i) => {
            const on = picks.includes(i), yes = DAY.right.includes(i);
            return (
              <li key={name} className={open ? (yes ? (on ? "got" : "missed") : "not") : undefined}>
                <button type="button" aria-pressed={on} disabled={open || (!on && !left)} onClick={() => pick(i)}>
                  <b>{on && <Ring n={i} />}{name}</b><small>{open && yes ? (on ? "You got it" : "You missed this") : about}</small>
                </button>
              </li>
            );
          })}
        </ul>
        {open
          ? <a className="button" href={play}>Play more days<ArrowUpRight size={18} aria-hidden /></a>
          : <button type="button" className="button" disabled={left > 0} onClick={() => { setTorn(true); setShown(true); }}>{left ? `Pick ${left} more` : "Show the answers"}</button>}
      </div>
    </>
  );
  return (
    <>
      <div className="tear-sheet tear-day">{sheet(shown)}</div>
      {torn && <div className="tear-sheet tear-day tear-off" aria-hidden="true" inert onAnimationEnd={(e) => { if (e.target === e.currentTarget) setTorn(false); }}>{sheet(false, false)}</div>}
    </>
  );
}

/** Scrolling tears pages off a wall calendar until it reaches a day you can play. */
export default function Tear({ play, children }: { play: string; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null), pad = useRef<HTMLDivElement>(null);
  const sheets = () => [...pad.current!.querySelectorAll<HTMLElement>("[data-goes]")];
  const under = () => pad.current!.querySelector<HTMLElement>(".tear-play")!;
  useEffect(() => { if (matchMedia(MOVES).matches) under().inert = true; }, []);

  useStage(track, (p, { h, enter }) => {
    sheets().forEach((el) => {
      const [a, b] = GOES[+el.dataset.goes!], t = part(a, b, p), lift = ease(0, 0.35, t), fall = t * t * t;
      el.style.transform = t ? `translate3d(${(-fall * 14).toFixed(2)}%, ${(lift * 10 + fall * h * 1.25).toFixed(1)}px, 0) rotate(${(lift * 3 + fall * 17).toFixed(2)}deg)` : "";
      el.toggleAttribute("data-torn", t > 0);
      el.style.visibility = t === 1 ? "hidden" : "";
    });
    under().inert = p < 0.72;
    pad.current!.style.transform = enter < 1 ? `rotate(${((1 - clamp(enter)) * -2.5).toFixed(2)}deg)` : "";
  }, () => {
    if (!pad.current) return;
    pad.current.removeAttribute("style"); under().inert = false;
    sheets().forEach((el) => { el.removeAttribute("style"); el.removeAttribute("data-torn"); });
  });

  return (
    <div className="track tear-track" ref={track}>
      <section className="stage tear" aria-labelledby="kal">
        <div className="tear-pad" ref={pad}>
          <div className="tear-strip" aria-hidden="true"><i /><i /></div>
          <div className="tear-stack">
            <div className="tear-play"><Day play={play} /></div>
            {LOOSE.map(([n, week], i) => <div key={n} className="tear-sheet tear-loose" data-goes={i + 1} style={{ "--z": LOOSE.length - i } as CSSProperties} aria-hidden="true"><b>{n}</b><strong>{week}</strong><span>{DAY.month}</span></div>)}
            <div className="tear-sheet tear-cover" data-goes={0}><Kal />{children}</div>
          </div>
          <div className="tear-rest" aria-hidden="true" />
        </div>
      </section>
    </div>
  );
}

# CLAUDE.md

Portfolio site. Next.js 16 App Router, plain CSS, deployed on Vercel from `main`.

```bash
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

No test suite is configured.

## Where things are

- `src/lib/data.ts`: every word, number and link. Each number comes from the project's own README or results. Do not round up or add claims that are not there.
- `src/app/page.tsx`: the home page. `src/app/work/[slug]/page.tsx`: the four case studies.
- `src/app/resume/page.tsx`: the resume. `public/Suryatej-Lalam-Resume.pdf` is that page printed, so make it again after changing the page: run `npm run build && npm start`, then `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --no-pdf-header-footer --print-to-pdf=public/Suryatej-Lalam-Resume.pdf http://localhost:3000/resume`. No phone number on either.
- `src/lib/stage.ts`: the scroll scenes. A tall `.track` holds a sticky `.stage`; `useStage` calls a draw function with how far the track has passed (0 to 1). The page scrolls natively. The condition for scenes (`MOVES`) is repeated in `globals.css`; without it every scene is an ordinary section. For something that is not pinned, `enter` (0 to 1) says how far it has come up the window.
- `src/components/opening.tsx`: the draggable map, then the dive through its pin into Work. Data (`public/hyderabad.bin`, `src/lib/hyderabad.json`) is made by `scripts/export-city.ts`, which runs inside the elastic-hyderabad repository.
- `src/components/day.tsx`: a day of Hyderabad, drawn live. Data (`public/media/hyderabad-day.dat`, `src/lib/hours.json`) is made by `scripts/export-hours.ts`, run the same way.
- `src/components/dig.tsx`: the cliff. The numbers at the top say where things are in `cliff.avif`; measure them again if the picture changes.
- `src/components/tear.tsx`: Kal Kya's calendar. Scrolling tears its sheets off until 19 November 2026, which can be played. The day is copied from kal-kya's `web/public/days.json`; the counts about Chrome, single-day stays and Dhurandhar come from its `tools/odd.py`.
- `src/components/mule-scene.tsx`, `mule-note.tsx`, `src/lib/portrait.ts`: the banknote. `portrait.ts` is copied from the mule repository.
- `src/components/beat-up.tsx`: the up or down game. `public/media/up.dat` holds 200 real weeks as rescaled shapes with no price levels, made by `scripts/export-up.py` from a rerun of market-etl's `agent_eval.py`. Scrolling draws the first line only.
- `src/components/guesses.tsx`: the four small studies as questions. Both faces share a grid cell, so answering must not change the height. `deck.tsx` stacks them: each sticks while the next slides over it, and one taller than the window sticks by its bottom edge.
- `src/components/tape.tsx`: the council meeting running past until 23:42. The lines are CivicSignal's own transcript of meeting 14218, word for word, mistakes included. Do not tidy them.
- `src/components/jot-note.tsx`: Jot's note, typed by scrolling, once. Touching it finishes it. The section copies Jot's own page (lsuryatej.github.io/jot): its papers and inks, the system monospace, and a dot at every row. Keep everything in it on the `--row` pitch.
- `src/components/council.tsx`, `src/lib/claims.ts`: CivicSignal's claim checker rewritten for the web. It must agree with `claims.py`: both must pass CivicSignal's `tests/claim_cases.json`. The record holds one docket.
- `src/components/recast.tsx`: converts `public/media/cliff-photo.jpg` in the visitor's browser. Nothing is uploaded.
- `src/components/ghost.tsx`, `src/lib/ghost.ts`: next words from phrases written for this page, not the app's language model. The copy has to say so.
- `src/components/cat.tsx`: PixelCat, copied cell for cell from the app. `LooseCat` walks the lines of More projects.
- `src/app/globals.css`: all styles. Each project scene sets its own `--ink` and `--button`.
- `src/app/api/contact/route.ts`: sends the contact form with Resend. Needs `RESEND_API_KEY`.

## Rules

- No rounded boxes, outlined pills or card panels. Controls come from the subject: a sentence with an underlined word, stops on a metro line, lines of an account under a banknote. Actions are heavy type on a thick rule. Round shapes only where the thing is round.
- Files in `public/media` are cached by visitors for a year: a changed file needs a new name.
- Pictures are compressed before they are committed (WebP or AVIF). Vercel's image service is switched off to stay inside the free plan. Keep the whole home page under 2 MB.
- Animate transforms, opacity and canvases only. Check `prefers-reduced-motion` after changing a scene.
- Mule uses made-up data only. Never mix it with the Lloyds work.
- Text contrast is at least 4.5:1. Films pause off screen and for people who ask for less motion.
- `src/lib/jot.ts` is Jot's calculator rewritten for the web. It must give the app's answers: compare it with `MathExpression.swift` after a change to either.
- Headlines say what the thing does or found, never how small the gain was. The limits stay in the text below, with the numbers.

import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";
import { Footer, Nav } from "@/components/chrome";
import BeatUp from "@/components/beat-up";
import Cat, { LooseCat } from "@/components/cat";
import Council from "@/components/council";
import Tape from "@/components/tape";
import Day from "@/components/day";
import Dig from "@/components/dig";
import Ghost from "@/components/ghost";
import Guesses from "@/components/guesses";
import JotNote from "@/components/jot-note";
import MuleScene from "@/components/mule-scene";
import Opening from "@/components/opening";
import Recast from "@/components/recast";
import Tear from "@/components/tear";
import { apps, cases, civic, contract, job, market, more, type CaseStudy } from "@/lib/data";

function Actions({ of }: { of: CaseStudy }) {
  return (
    <p className="actions">
      <a className="button" href={of.play}>{of.playLabel}<ArrowUpRight size={18} aria-hidden /></a>
      <Link href={`/work/${of.slug}`}>Read the case study</Link>
    </p>
  );
}
/** What the scene above it showed, in words. */
function Under({ of, look, act }: { of: CaseStudy; look: string; act?: boolean }) {
  return (
    <div className={`under ${look}`}>
      <div>
        <p className="lead">{of.intro}</p>
        {act && <Actions of={of} />}
      </div>
      <div className="finding">
        {of.odd.map((o) => <div key={o.title}><h3>{o.title}</h3><p>{o.text}</p></div>)}
        <p className="small">{of.made}</p>
      </div>
    </div>
  );
}
const Get = ({ href, children }: { href: string; children: React.ReactNode }) => <a className="button" href={href}><Download size={17} aria-hidden />{children}</a>;

export default function Home() {
  const { mule, "elastic-hyderabad": elastic, "fossil-record": fossil, "kal-kya": kal } = cases;
  return (
    <>
      <Nav />
      <main>
        <Opening>
          <section className="now" aria-labelledby="work-title">
            <h2 id="work-title">Work</h2>
            <p className="lit">{job.text.split(" ").map((w, i) => <span key={i}>{w} </span>)}</p>
            <p><b>{job.title}</b><br />{job.period}</p>
          </section>
        </Opening>
        <section className="job" aria-label="What I have done there">
          <dl>{job.points.map((p) => <div key={p.title}><dt>{p.title}</dt><dd>{p.text}</dd></div>)}</dl>
          <div className="contract">
            <h3>{contract.title}</h3>
            <div><p>{contract.text}</p><p className="small">{contract.role}</p></div>
          </div>
          <ul className="before">{job.before.map((b) => <li key={b}>{b}</li>)}</ul>
          <p className="actions"><Link className="button" href="/resume">See my resume</Link></p>
        </section>

        <div id="projects">
          <MuleScene actions={<Actions of={mule} />}>
            <h2 id="mule">{mule.title}</h2>
            <p className="lead">{mule.line}</p>
          </MuleScene>
          <Under of={mule} look="mule" />

          <Day>
            <h2 id="elastic">{elastic.title}</h2>
            <p className="lead">{elastic.line}</p>
          </Day>
          <Under of={elastic} look="night" act />

          <Dig>
            <h2 id="fossil">{fossil.title}</h2>
            <p className="lead">{fossil.line}</p>
          </Dig>
          <Under of={fossil} look="fossil" act />

          <Tear play={kal.play}>
            <h2 id="kal">{kal.title}</h2>
            <p className="lead">{kal.line}</p>
          </Tear>
          <Under of={kal} look="kal" act />
        </div>

        <section className="studies" id="studies" aria-labelledby="studies-title">
          <h2 id="studies-title">Things I tested</h2>
          <article className="market">
            <div>
              <h3>{market.finding}</h3>
              <p>{market.text}</p>
              <p className="small"><b>{market.title}</b>. <a href={market.href}>{market.code}</a></p>
            </div>
            <div>
              <h3 className="dare">{market.dare}</h3>
              <BeatUp />
            </div>
          </article>
          <Guesses />
          <article className="civic">
            <Tape><h3>{civic.finding}</h3></Tape>
            <div className="civic-check">
              <div>
                <p>{civic.text}</p>
                <p className="small">{civic.title}. The code is private for now.</p>
              </div>
              <Council />
            </div>
          </article>
        </section>

        <section className="apps" id="apps" aria-labelledby="apps-title">
          <h2 id="apps-title">Mac apps</h2>
          <article className="app-jot">
            <div className="jot-words">
              <h3><span aria-hidden="true"># </span>{apps.jot.title}</h3>
              <p>{apps.jot.text}</p>
              <p className="jot-soft">{apps.jot.detail}</p>
              <fieldset className="jot-papers">
                <legend>Paper:</legend>
                {["Cream", "White", "True dark"].map((name, i) => <label key={name}><input type="radio" name="paper" value={name} defaultChecked={!i} /><span>{name}</span></label>)}
              </fieldset>
              <p className="actions"><Get href={apps.jot.download}>Download Jot</Get><a href={apps.jot.code}>Code</a></p>
            </div>
            <JotNote />
          </article>
          <article className="app-cat">
            <div>
              <h3>{apps.pixelcat.title}</h3>
              <p>{apps.pixelcat.text}</p>
              <p className="small">{apps.pixelcat.detail}</p>
              <p className="actions"><Get href={apps.pixelcat.download}>Download PixelCat</Get><a href={apps.pixelcat.code}>Code</a></p>
            </div>
            <Cat />
          </article>
          <div className="app-pair">
            <article className="app-recast">
              <div><h3>{apps.recast.title}</h3><p>{apps.recast.text}</p></div>
              <Recast />
              <p className="actions"><a href={apps.recast.href}>Code</a></p>
            </article>
            <article className="app-ghost">
              <div><h3>{apps.ghost.title}</h3><p>{apps.ghost.text}</p></div>
              <Ghost />
              <p className="actions"><a href={apps.ghost.href}>Code</a></p>
            </article>
          </div>
        </section>

        <section className="all" id="more" aria-labelledby="more-title">
          <h2 id="more-title">More projects</h2>
          <LooseCat />
          {more.map((g) => (
            <div className="group" key={g.group}>
              <h3>{g.group}</h3>
              <ul>
                {g.items.map((o) => (
                  <li key={o.title}>
                    <a href={o.href}>{o.title}</a>
                    <span>{o.text}</span>
                    <span className="tools">{o.tools}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}

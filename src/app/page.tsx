import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";
import { Footer, Nav } from "@/components/chrome";
import Day from "@/components/day";
import Cat from "@/components/cat";
import Dig from "@/components/dig";
import JotNote from "@/components/jot-note";
import MuleScene from "@/components/mule-scene";
import Opening from "@/components/opening";
import { apps, cases, civic, contract, job, market, more, studies, type CaseStudy } from "@/lib/data";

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
        <h3>{of.finding.title}</h3>
        <p>{of.finding.text}</p>
        <p className="small">{of.made}</p>
      </div>
    </div>
  );
}
const Get = ({ href, children }: { href: string; children: React.ReactNode }) => <a className="button" href={href}><Download size={17} aria-hidden />{children}</a>;

export default function Home() {
  const { mule, "elastic-hyderabad": elastic, "fossil-record": fossil } = cases;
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
        </div>

        <section className="studies" id="studies" aria-labelledby="studies-title">
          <h2 id="studies-title">Things I tested</h2>
          <article className="market">
            <div>
              <h3>{market.finding}</h3>
              <p>{market.text}</p>
              <p className="small"><b>{market.title}</b>. <a href={market.href}>{market.code}</a></p>
            </div>
            <figure>
              <dl>{market.scores.map((s) => <div key={s.name} style={{ "--v": s.value / 60 } as React.CSSProperties}><dt>{s.name}</dt><dd>{s.value}%</dd></div>)}</dl>
              <figcaption className="small">How often each was right about a share going up or down. Bars start at zero.</figcaption>
            </figure>
          </article>
          <article className="civic">
            <Image src="/media/civicsignal-answer.webp" alt="CivicSignal answering what happened to docket 1391, with a note that the answer matches the vote record" width={640} height={290} />
            <div>
              <h3>{civic.finding}</h3>
              <p>{civic.text}</p>
              <p className="small">{civic.title}. The code is private for now.</p>
            </div>
          </article>
          <ul>
            {studies.map((s) => (
              <li key={s.name}>
                <h3>{s.finding}</h3>
                <p>{s.text}</p>
                <p className="small">{s.href ? <a href={s.href}>{s.name}</a> : `${s.name}. Not published.`}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="apps" id="apps" aria-labelledby="apps-title">
          <h2 id="apps-title">Mac apps</h2>
          <article className="app-jot">
            <JotNote />
            <div>
              <h3>{apps.jot.title}</h3>
              <p>{apps.jot.text}</p>
              <p className="small">{apps.jot.detail}</p>
              <p className="actions"><Get href={apps.jot.download}>Download Jot</Get><a href={apps.jot.code}>Code</a></p>
            </div>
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
          <ul className="app-more">
            {apps.more.map((a) => <li key={a.title}><h3><a href={a.href}>{a.title}</a></h3><p>{a.text}</p></li>)}
          </ul>
        </section>

        <section className="all" id="more" aria-labelledby="more-title">
          <h2 id="more-title">More projects</h2>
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

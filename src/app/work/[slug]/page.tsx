import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Footer, Nav } from "@/components/chrome";
import Film from "@/components/film";
import MuleNote from "@/components/mule-note";
import { Day } from "@/components/tear";
import { caseOrder, cases, type Slug } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => caseOrder.map((slug) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = cases[(await params).slug as Slug];
  return c ? { title: c.title, description: c.line } : {};
}

const theme: Record<Slug, string> = { mule: "mule", "elastic-hyderabad": "elastic", "fossil-record": "fossil", "kal-kya": "kal" };

export default async function Work({ params }: Props) {
  const slug = (await params).slug as Slug;
  const c = cases[slug];
  if (!c) notFound();
  const next = cases[caseOrder[(caseOrder.indexOf(slug) + 1) % caseOrder.length]];
  return (
    <>
      <Nav />
      <main className={`case ${theme[slug]}`}>
        <header>
          <h1>{c.title}</h1>
          <p className="lead">{c.line}</p>
          <p className="actions">
            <a className="button" href={c.play}>{c.playLabel}<ArrowUpRight size={18} aria-hidden /></a>
            <a href={c.code}>Read the code</a>
          </p>
        </header>
        <div className="case-show">
          {slug === "mule" && <MuleNote />}
          {slug === "elastic-hyderabad" && <Film src="/media/hyderabad-day-small.mp4" poster="/media/hyderabad-day.jpg" width={900} height={900} clock={[6, 23.5]} label="Hyderabad stretching and shrinking around Charminar from 6 am to 11:30 pm" />}
          {slug === "fossil-record" && <Image src="/media/cliff.webp" alt="A striped cliff with coloured shapes rising through the layers, one for each kind of animal." width={2400} height={1350} priority />}
          {slug === "kal-kya" && <div><Day play={c.play} /></div>}
        </div>
        <div className="case-text">
          <p className="lead">{c.intro}</p>
          {c.sections.map((s) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              {s.text.map((t) => <p key={t}>{t}</p>)}
            </section>
          ))}
          {c.table && (
            <table>
              <caption>{c.table.caption}</caption>
              <thead><tr>{c.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
              <tbody>{c.table.rows.map((r) => <tr key={r[0]}>{r.map((v, i) => (i ? <td key={i}>{v}</td> : <th key={i} scope="row">{v}</th>))}</tr>)}</tbody>
            </table>
          )}
          <section>
            <h2>The fine print</h2>
            <p>{c.fine}</p>
          </section>
          <p className="case-next">Next: <Link href={`/work/${next.slug}`}>{next.title}</Link></p>
        </div>
      </main>
      <Footer />
    </>
  );
}

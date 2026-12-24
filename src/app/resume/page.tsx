import type { Metadata } from "next";
import { Download } from "lucide-react";
import { Footer, Nav } from "@/components/chrome";
import { personal, resume } from "@/lib/data";

export const metadata: Metadata = { title: "Resume", description: resume.summary };

const SITE = "https://suryatej.vercel.app";
const bare = (url: string) => url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");

export default function Resume() {
  return (
    <>
      <Nav />
      <main className="resume" id="work">
        <header>
          <h1>{personal.name}</h1>
          <p className="lead">{resume.summary}</p>
          <p className="resume-links">
            <span>{personal.location}</span>
            <a href={`mailto:${personal.email}`}>{personal.email}</a>
            <a href={personal.github}>{bare(personal.github)}</a>
            <a href={personal.linkedin}>{bare(personal.linkedin)}</a>
            <a className="print-only" href={SITE}>{bare(SITE)}</a>
          </p>
          <p className="actions"><a className="button" href={resume.pdf} download><Download size={17} aria-hidden />Download as PDF</a></p>
        </header>
        <section>
          <h2>Experience</h2>
          <div>
            {resume.jobs.map((j) => (
              <article key={j.title}>
                <h3>{j.title}</h3>
                <p className="small"><b>{j.at}</b>, {j.when}</p>
                <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </article>
            ))}
          </div>
        </section>
        <section>
          <h2>Projects</h2>
          <dl>{resume.projects.map((p) => <div key={p.title}><dt><a href={p.href}>{p.title}</a></dt><dd>{p.text}</dd></div>)}</dl>
        </section>
        <section>
          <h2>Skills</h2>
          <dl>{resume.skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>
        <section>
          <h2>Education</h2>
          <ul>{resume.education.map((e) => <li key={e}>{e}</li>)}</ul>
        </section>
      </main>
      <Footer />
    </>
  );
}

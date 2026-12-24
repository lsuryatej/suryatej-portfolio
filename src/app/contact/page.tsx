"use client";

import { useState } from "react";
import { Nav } from "@/components/chrome";
import { personal } from "@/lib/data";

type State = "idle" | "sending" | "sent" | "failed";

export default function ContactPage() {
  const [state, setState] = useState<State>("idle");

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) throw new Error();
      form.reset();
      setState("sent");
    } catch {
      setState("failed");
    }
  };

  return (
    <>
      <Nav />
      <main className="contact">
        <div>
          <h1>Say hello</h1>
          <p className="lead">About a job, a project, or a bus route I got wrong.</p>
          <p><a href={`mailto:${personal.email}`}>{personal.email}</a><br /><a href={personal.linkedin}>LinkedIn</a><br /><a href={personal.github}>GitHub</a></p>
        </div>
        <form onSubmit={send}>
          <label>Your name<input name="name" autoComplete="name" required /></label>
          <label>Your email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Subject, if you like<input name="subject" /></label>
          <label>Message<textarea name="message" rows={6} required /></label>
          <button className="button" disabled={state === "sending"}>{state === "sending" ? "Sending" : "Send"}</button>
          <p role="status">
            {state === "sent" && "Sent. I will write back to the address you gave."}
            {state === "failed" && `That did not send. Your message is still here. You can also email ${personal.email}.`}
          </p>
        </form>
      </main>
    </>
  );
}

import Link from "next/link";
import NavHide from "@/components/nav-hide";
import { personal } from "@/lib/data";

export function Nav() {
  return (
    <NavHide>
      <Link href="/#work">Work</Link>
      <Link href="/#projects">Projects</Link>
      <Link href="/#more">More projects</Link>
      <Link href="/resume">Resume</Link>
      <Link href="/contact">Contact</Link>
    </NavHide>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <h2>Say hello</h2>
      <a className="foot-mail" href={`mailto:${personal.email}`}>{personal.email}</a>
      <ul>
        <li><Link href="/contact">Write to me here</Link></li>
        <li><Link href="/resume">Resume</Link></li>
        <li><a href={personal.github}>GitHub</a></li>
        <li><a href={personal.linkedin}>LinkedIn</a></li>
      </ul>
    </footer>
  );
}

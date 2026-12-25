"use client";

import { useEffect, useRef, useState } from "react";

/** Recast's image menu, cut down to what a browser can really convert. The files that come out are real. */
type Kind = "png" | "webp" | "pdf" | "small";
const MENU: Record<Kind, string> = { png: "PNG", webp: "WebP", pdf: "PDF", small: "Shrink Under 0.05 MB" };
interface Made { id: number; name: string; size: number; url: string; face: string }
const SOURCE = "/media/cliff-photo.jpg", SOURCE_SIZE = 118321;
const kb = (n: number) => (n < 1e6 ? `${Math.round(n / 1000)} KB` : `${(n / 1e6).toFixed(1)} MB`);

/** Safari cannot, so the menu leaves it out there. */
let webp: boolean | undefined;
const writesWebp = () => (webp ??= document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp"));
const blob = (c: HTMLCanvasElement, type: string, q?: number) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b && b.type === type ? ok(b) : no(new Error("format"))), type, q));

/** The best quality that fits, found by halving, as the app does. */
async function shrink(c: HTMLCanvasElement, limit: number) {
  let low = 0.05, high = 0.95, best = await blob(c, "image/jpeg", low);
  for (let i = 0; i < 7; i++) { const q = (low + high) / 2, b = await blob(c, "image/jpeg", q); if (b.size <= limit) { best = b; low = q; } else high = q; }
  return best;
}
/** One page holding one JPEG. */
async function pdf(jpeg: Blob, w: number, h: number) {
  const text = new TextEncoder(), parts: BlobPart[] = [], at: number[] = [];
  let size = 0;
  const put = (x: string | ArrayBuffer) => { const b = typeof x === "string" ? text.encode(x) : new Uint8Array(x); parts.push(b); size += b.length; };
  const obj = (n: number, head: string) => { at[n] = size; put(`${n} 0 obj\n${head}`); };
  const page = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
  put("%PDF-1.4\n");
  obj(1, "<</Type/Catalog/Pages 2 0 R>>\nendobj\n");
  obj(2, "<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n");
  obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>\nendobj\n`);
  obj(4, `<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpeg.size}>>\nstream\n`);
  put(await jpeg.arrayBuffer()); put("\nendstream\nendobj\n");
  obj(5, `<</Length ${page.length}>>\nstream\n${page}\nendstream\nendobj\n`);
  const table = size;
  put(`xref\n0 6\n0000000000 65535 f \n${at.slice(1).map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${table}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}

export default function Recast() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<Kind | null>(null);
  const [made, setMade] = useState<Made[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const file = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const urls = useRef<string[]>([]);
  const id = useRef(0);

  useEffect(() => { const u = urls.current; return () => u.forEach((x) => URL.revokeObjectURL(x)); }, []);
  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector("button")?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => { if (!menu.current?.contains(e.target as Node) && !file.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [open]);

  const close = () => { setOpen(false); file.current?.focus({ preventScroll: true }); };
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const all = [...menu.current!.querySelectorAll("button")], i = all.indexOf(document.activeElement as HTMLButtonElement);
    all[(i + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length].focus({ preventScroll: true });
  };
  const convert = async (k: Kind) => {
    close(); setBusy(true); setNote("");
    try {
      const img = new Image();
      img.src = SOURCE;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext("2d")!.drawImage(img, 0, 0);
      const out = k === "png" ? await blob(c, "image/png") : k === "webp" ? await blob(c, "image/webp", 0.82) : k === "small" ? await shrink(c, 50_000)
        : await pdf(await blob(c, "image/jpeg", 0.9), c.width, c.height);
      const url = URL.createObjectURL(out);
      urls.current.push(url);
      const name = k === "small" ? "Cliff small.jpg" : `Cliff.${k}`;
      setMade((m) => [{ id: ++id.current, name, size: out.size, url, face: k === "small" ? "JPG" : k.toUpperCase() }, ...m.filter((x) => x.name !== name)].slice(0, 4));
      setLast(k);
      setNote(`Made ${name}, ${kb(out.size)}. The file is real: tap it to keep it.`);
    } catch { setNote(k === "webp" ? "This browser can’t write WebP. The app can." : "That did not work here. Try another format."); }
    setBusy(false);
  };
  const item = (k: Kind, label = MENU[k]) => <button key={label} type="button" role="menuitem" onClick={() => convert(k)}>{label}</button>;

  return (
    <div className="recast">
      <div className="recast-desk">
        <div className="recast-from">
          <button ref={file} type="button" className="file" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} onContextMenu={(e) => { e.preventDefault(); setOpen(true); }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={SOURCE} alt="" width={900} height={600} loading="lazy" draggable={false} />
            <span>Cliff.jpg</span><span className="file-size">{kb(SOURCE_SIZE)}</span>
          </button>
          {open && (
            <div className="recast-menu" ref={menu} role="menu" aria-label="Recast" onKeyDown={keys}>
              <p aria-hidden="true">Recast</p>
              {last && item(last, `Again: ${MENU[last]}`)}
              {(["png", "webp", "pdf", "small"] as Kind[]).filter((k) => k !== "webp" || writesWebp()).map((k) => item(k))}
            </div>
          )}
        </div>
        <ul className="recast-made">
          {made.map((m) => <li key={m.id}><a className="file" href={m.url} download={m.name}><i aria-hidden="true">{m.face}</i><span>{m.name}</span><span className="file-size">{kb(m.size)}</span></a></li>)}
        </ul>
      </div>
      <p className="small" role="status">{busy ? "Converting." : note || "Right-click the picture, or tap it. It converts here, in your browser."}</p>
    </div>
  );
}

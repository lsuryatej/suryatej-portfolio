"use client";

import { useRef, useState } from "react";
import { suggest, word } from "@/lib/ghost";

const START = "Sorry, I am ";

/** Same keys as the app: Tab takes a word, ~ takes everything, Escape sends the suggestion away. */
export default function Ghost() {
  const [text, setText] = useState(START);
  const [off, setOff] = useState(false);
  const [end, setEnd] = useState(true);
  const field = useRef<HTMLTextAreaElement>(null);
  const met = useRef(false);
  const grey = off || !end ? "" : suggest(text);
  const take = (all: boolean) => {
    setText((text + (all ? grey : word(grey))).slice(0, 220));
    setOff(false);
    requestAnimationFrame(() => { const el = field.current!; el.setSelectionRange(el.value.length, el.value.length); setEnd(true); });
  };
  return (
    <div className="ghost">
      <div className="ghost-paper">
        <div className="ghost-back" aria-hidden="true"><span>{text}</span><i>{grey}</i>{"\u200b"}</div>
        <textarea ref={field} value={text} maxLength={220} aria-label="Type here to see suggestions" aria-describedby="ghost-says" spellCheck={false} autoCapitalize="sentences" autoCorrect="off" autoComplete="off"
          onChange={(e) => { setText(e.target.value); setOff(false); setEnd(e.target.selectionStart === e.target.value.length); }}
          onFocus={(e) => { if (!met.current) { met.current = true; e.currentTarget.setSelectionRange(text.length, text.length); } }}
          onSelect={(e) => setEnd(e.currentTarget.selectionStart === text.length)}
          onKeyDown={(e) => {
            if (!grey || e.nativeEvent.isComposing) return;
            if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); take(false); }
            else if (e.key === "~") { e.preventDefault(); take(true); }
            else if (e.key === "Escape") setOff(true);
          }} />
      </div>
      <p className="unseen" id="ghost-says">{grey ? `Suggestion: ${grey.trim()}. Tab takes a word, Escape dismisses it.` : "No suggestion."}</p>
      <p className="ghost-keys">
        <button type="button" className="plain" disabled={!grey} onPointerDown={(e) => e.preventDefault()} onClick={() => take(false)}>Take a word <kbd>Tab</kbd></button>
        <button type="button" className="plain" disabled={!grey} onPointerDown={(e) => e.preventDefault()} onClick={() => take(true)}>Take it all <kbd>~</kbd></button>
      </p>
    </div>
  );
}

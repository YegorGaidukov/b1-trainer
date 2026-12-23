import { useEffect, useRef, useState } from "preact/hooks";
import { loadStory, STORIES, type Story } from "../content/stories";
import type { Sentence } from "../content/stories/parse";
import { announce, Button, FitWord, Hear, Minutes, Report, Session } from "./parts";
import { getLive, go, update, useLive } from "./store";

export const minutes = (words: number) => Math.max(2, Math.round(words / 80));

export function Reading() {
  const { state } = useLive();
  const [open, setOpen] = useState<Story | null>(null);
  if (open) return <Text story={open} onClose={() => { setOpen(null); window.scrollTo(0, 0); }} />;
  return (
    <Session title="Reading" onClose={() => go("today")}>
      <article class="read">
        <h2>Short stories</h2>
        <p>Tap any word to see what it means there. Everything works offline.</p>
        <ul class="stories">{STORIES.map((s) => {
          const r = state.reading?.[s.id];
          return <li key={s.id}><button type="button" onClick={() => { window.scrollTo(0, 0); setOpen(s); }}>
            <b lang="de">{s.title}</b><Minutes n={minutes(s.words)} />
            <span>{s.author}, {s.published}</span>
            <span class="small">{s.about}</span>
            <span class="small">{r?.done ? "Read, level" : r ? "Started, level" : "Level"} {s.level}</span>
          </button></li>;
        })}</ul>
      </article>
    </Session>
  );
}

function Text({ story, onClose }: { story: Story; onClose: () => void }) {
  const [text, setText] = useState<Sentence[][] | null>(null);
  const [failed, setFailed] = useState(false);
  const [tap, setTap] = useState<{ p: number; s: number; g: number } | null>(null);
  const [whole, setWhole] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const savePlace = useRef(() => {});

  useEffect(() => { loadStory(story.id).then(setText, () => setFailed(true)); }, [story.id]);

  // Go back to the paragraph read last, then keep noting the one at the top of the screen.
  useEffect(() => {
    if (!text) return;
    const paragraphs = [...body.current!.children] as HTMLElement[];
    const r = getLive().state.reading?.[story.id];
    if (r && !r.done && r.at > 0) paragraphs[Math.min(r.at, paragraphs.length - 1)].scrollIntoView({ block: "start" });
    let timer = 0;
    const save = () => {
      const top = paragraphs.findIndex((el) => el.getBoundingClientRect().bottom > 120);
      const at = top < 0 ? paragraphs.length - 1 : top, old = getLive().state.reading?.[story.id];
      if (old?.done || (old?.at ?? 0) === at) return;
      update((s) => { (s.reading ??= {})[story.id] = { at, done: false }; });
    };
    const later = () => { clearTimeout(timer); timer = window.setTimeout(save, 600); };
    savePlace.current = save;
    window.addEventListener("scroll", later, { passive: true });
    return () => { clearTimeout(timer); window.removeEventListener("scroll", later); };
  }, [text]);

  // The panel must not hide the word that was tapped.
  useEffect(() => {
    const el = body.current?.querySelector(".tapped");
    if (!el || !sheet.current) return;
    const over = el.getBoundingClientRect().bottom + 24 - sheet.current.getBoundingClientRect().top;
    if (over > 0) window.scrollBy({ top: over, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [tap, whole]);

  const onTap = (e: MouseEvent) => {
    const at = (e.target as HTMLElement).closest<HTMLElement>("[data-g]")?.dataset.g?.split(",").map(Number);
    setWhole(false);
    if (!at) return setTap(null);
    const [p, s, g] = at;
    if (tap && tap.p === p && tap.s === s && tap.g === g) return setTap(null);
    setTap({ p, s, g });
    const w = text![p][s].glosses[g];
    announce(`${w.lemma}: ${w.meaning}`);
  };

  const sentence = tap && text ? text[tap.p][tap.s] : null;
  const word = sentence && sentence.glosses[tap!.g];
  const [head, plural] = word?.lemma.split(/, (?=die [A-ZÄÖÜ])/) ?? [];
  const gender = word && !word.lemma.includes("(plural)") ? word.lemma.match(/^(der|die|das) \S/)?.[1] : undefined;

  return (
    <Session title={story.title} lang="de" sub={`${story.author.split(" ").at(-1)}, ${story.published}`} onClose={() => { savePlace.current(); onClose(); }}>
      <article class="read story">
        {failed ? <p>This story is not on your phone yet. Connect to the internet and open it again.</p>
          : text && <div class="text" lang="de" ref={body} onClick={onTap}>{text.map((p, i) => <p key={i}>{p.map((s, j) => <span key={j}>{s.parts.map((x, k) =>
            x.g === null ? x.text : <span key={k} data-g={`${i},${j},${x.g}`} class={tap && tap.p === i && tap.s === j && tap.g === x.g ? `tapped ${gender ?? ""}` : undefined}>{x.text}</span>)} </span>)}</p>)}</div>}
        {text && <><Button onClick={() => { update((s) => { (s.reading ??= {})[story.id] = { at: 0, done: true }; }); onClose(); }}>I have read it</Button>
          <p class="small">Text by {story.author} ({story.years}), first published {story.published}, from <a href={story.source} target="_blank" rel="noreferrer">German Wikisource</a>, in the public domain. The spelling follows today’s rules. Meanings and translations were written with AI for this app.</p></>}
      </article>
      {word && <aside class={`card sheet ${gender ?? "plain"}`} ref={sheet} aria-label="Meaning">
        <div lang="de">{gender && <span class="article">{gender}</span>}<FitWord text={gender ? head!.slice(4) : head!} /></div>
        {plural && <p class="small">Plural: <span lang="de">{plural.trim()}</span></p>}
        <p class="meaning">{word.meaning}</p>
        {whole && <p class="sheet-sentence">{sentence!.en}</p>}
        <div class="tools">
          <Hear text={whole ? sentence!.de : head!.split(/[,(]/)[0]} />
          <button type="button" class="link" aria-expanded={whole} onClick={() => setWhole(!whole)}>{whole ? "Hide sentence" : "Translate sentence"}</button>
          <button type="button" class="link sheet-close" onClick={() => setTap(null)}>Close</button>
        </div>
        {whole && <Report key={`${tap!.p},${tap!.s}`} id={`story:${story.id}:${sentence!.de.slice(0, 60)}`} />}
      </aside>}
    </Session>
  );
}

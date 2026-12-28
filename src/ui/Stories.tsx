import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { loadStory, STORIES, type Story } from "../content/stories";
import type { Sentence } from "../content/stories/parse";
import { whole } from "./lines";
import { announce, Articles, Button, FitWord, Hear, Minutes, Report, Session } from "./parts";
import { tr } from "../lib/lang";
import { t } from "../text";
import { getLive, go, inStory, note, openStory, update, useLive } from "./store";
import { isMarked, toggleMark } from "./Touch";

const minutes = (words: number) => Math.max(2, Math.round(words / 80));

export function Stories() {
  const { state } = useLive(), x = t().stories;
  return (
    <Session title={x.title} onClose={() => go("today")}>
      <article class="read">
        <p class="lead">{x.how}</p>
        <ul class="stories">{STORIES.map((s) => {
          const r = state.reading?.[s.id];
          return <li key={s.id}><button type="button" onClick={() => openStory(s.id)}>
            <b lang="de">{s.title}</b><Minutes n={minutes(s.words)} />
            <span>{tr(s.author)}, {s.published}</span>
            <span class="small">{tr(s.about)}</span>
            <span class="small">{r?.done ? x.read : r ? x.started : x.level} {tr(s.level)}</span>
          </button></li>;
        })}</ul>
      </article>
    </Session>
  );
}

export function StoryText() {
  const { state } = useLive();
  const [story] = useState<Story>(() => STORIES.find((s) => s.id === getLive().story)!);
  const [text, setText] = useState<Sentence[][] | null>(null);
  const [failed, setFailed] = useState(false);
  const [tap, setTap] = useState<{ p: number; s: number; g: number } | null>(null);
  const [full, setFull] = useState(false);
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
    const over = el.getBoundingClientRect().bottom + 24 - sheet.current.offsetTop;
    if (over > 0) window.scrollBy({ top: over, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [tap, full]);

  const onTap = (e: MouseEvent) => {
    const at = (e.target as HTMLElement).closest<HTMLElement>("[data-g]")?.dataset.g?.split(",").map(Number);
    setFull(false);
    if (!at) return setTap(null);
    const [p, s, g] = at;
    if (tap && tap.p === p && tap.s === s && tap.g === g) return setTap(null);
    setTap({ p, s, g });
    const w = text![p][s].glosses[g];
    announce(`${t().lemma(w.lemma)}: ${tr(w.meaning)}`);
    note({ k: "lookup", story: story.id, word: w.lemma, sentence: text![p][s].de });
  };

  const sentence = tap && text ? text[tap.p][tap.s] : null;
  const word = sentence && sentence.glosses[tap!.g];
  const [head, plural] = word?.lemma.split(/, (?=die [A-ZÄÖÜ])/) ?? [];
  const gender = word && !word.lemma.includes("(plural)") ? word.lemma.match(/^(der|die|das) \S/)?.[1] : undefined;

  const asking = () => !tap || !text ? null : ({
    text: sentence!.parts.filter((x) => x.g === tap!.g).map((x) => x.text).join(" … "), line: sentence!.de,
    screen: [story.title, ...text!.slice(Math.max(0, tap!.p - 1), tap!.p + 2).map((p) => p.map((s) => s.de).join(" "))].join("\n"), open: false,
  });
  // For Touch.tsx: the meaning of a word that is held, and what Mephi is asked about while the panel is open.
  useEffect(() => {
    inStory.gloss = (el) => { const at = el.closest<HTMLElement>("[data-g]")?.dataset.g?.split(",").map(Number); return at && text ? text[at[0]][at[1]].glosses[at[2]] : null; };
    return () => { inStory.gloss = null; };
  }, [text]);
  useEffect(() => { inStory.asking = asking; return () => { inStory.asking = null; }; }, [tap, text]);
  const tapped = () => body.current?.querySelector(".tapped") ?? null;
  const [marked, setMarked] = useState(false);
  useLayoutEffect(() => { const el = tapped(); setMarked(!!el && isMarked(el)); }, [tap, state.marked]);

  return (
    <Session title={story.title} lang="de" sub={`${tr(story.author).split(" ").at(-1)}, ${story.published}`} onClose={() => { savePlace.current(); go("stories"); }}>
      <article class="read story">
        {failed ? <p>{t().stories.failed}</p>
          : text && <div class="text" lang="de" ref={body} onClick={onTap}>{text.map((p, i) => <p key={i}>{p.map((s, j) => <span key={j}>{s.parts.map((x, k) =>
            x.g === null ? whole(x.text) : <span key={k} data-g={`${i},${j},${x.g}`} class={tap && tap.p === i && tap.s === j && tap.g === x.g ? `tapped ${gender ?? ""}` : undefined}>{x.text}</span>)} </span>)}</p>)}</div>}
        {text && <><Button onClick={() => { update((s) => { (s.reading ??= {})[story.id] = { at: 0, done: true }; }); go("stories"); }}>{t().stories.done}</Button>
          <p class="small">{t().stories.source(tr(story.author), tr(story.years), story.published)} <a href={story.source} target="_blank" rel="noreferrer">{t().stories.wikisource}</a>, {t().stories.rights}</p></>}
      </article>
      {word && <aside class={`card sheet ${gender ?? "plain"}`} ref={sheet} aria-label={t().stories.meaning}>
        <div key={`${tap!.p},${tap!.s},${tap!.g}`} class="appear">
          {gender && <Articles it={gender} />}
          <div lang="de"><FitWord text={t().lemma(gender ? head!.slice(4) : head!)} /></div>
          {plural && <p class="small">{t().stories.plural} <span lang="de">{t().lemma(plural.trim())}</span></p>}
          <p class="meaning">{whole(tr(word.meaning))}</p>
        </div>
        {full && <p class="sheet-sentence">{whole(tr(sentence!.meaning))}</p>}
        <div class="tools">
          <Hear text={full ? sentence!.de : head!.split(/[,(]/)[0]} />
          <button type="button" class="link" aria-expanded={full} onClick={() => { if (!full) note({ k: "translate", story: story.id, sentence: sentence!.de }); setFull(!full); }}>{full ? t().stories.hide : t().stories.translate}</button>
          <button type="button" class="link" aria-pressed={marked} onClick={() => { const el = tapped(); if (el) toggleMark(el); }}>{marked ? t().mine.isMarked : t().mine.mark}</button>
          <button type="button" class="link sheet-close" onClick={() => setTap(null)}>{t().close}</button>
        </div>
        {full && <Report key={`${tap!.p},${tap!.s}`} id={`story:${story.id}:${sentence!.de.slice(0, 60)}`} />}
      </aside>}
    </Session>
  );
}

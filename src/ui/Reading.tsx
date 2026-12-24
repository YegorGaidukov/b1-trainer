import { useEffect, useRef, useState } from "preact/hooks";
import { SETS } from "../content/reading";
import { loadStory, STORIES, type Story } from "../content/stories";
import type { Sentence } from "../content/stories/parse";
import { announce, Articles, Button, FitWord, Hear, Minutes, Report, Session } from "./parts";
import { tr } from "../lib/lang";
import { nextPart, partKey, PARTS } from "../lib/reading";
import { t } from "../text";
import { askAbout, getLive, go, note, openPart, openStory, update, useLive } from "./store";
import { pointsText } from "./ReadingPart";

const minutes = (words: number) => Math.max(2, Math.round(words / 80));

export function Reading() {
  const { state } = useLive(), x = t().reading;
  const next = nextPart(state, SETS), begun = state.readingParts?.[partKey(next)], p = PARTS[next.part];
  const goesOn = !!begun && !begun.done && Object.keys(begun.given).length > 0;
  // A part that comes round again starts empty. Its old results are kept.
  const start = () => { if (begun?.done) update((s) => { const y = s.readingParts![partKey(next)]; y.given = {}; y.seconds = 0; y.done = false; }); openPart(next); };
  return (
    <Session title={x.title} onClose={() => go("today")}>
      <article class="read">
        <div class="card lilac"><p>{x.where(next.set, next.part)}</p><h2>{x.parts[next.part]}</h2><p class="lead">{x.tasks[next.part]}</p><p>{x.worth(pointsText(p.each))}</p></div>
        <details><summary>{x.howExam}</summary><ul class="rules">{x.rules.map((r) => <li key={r}>{r}</li>)}</ul><p class="small">{x.own}</p></details>
        <details><summary>{x.all}</summary>{SETS.map((set) => <div key={set.id} class="set"><h3>{x.set(set.id)}</h3><ul class="list">{([1, 2, 3] as const).map((part) => {
          const y = state.readingParts?.[partKey({ set: set.id, part })], last = y?.results.at(-1);
          return <li key={part}><button type="button" onClick={() => openPart({ set: set.id, part })}><span>{x.parts[part]}</span>
            <span class="small">{y && !y.done && Object.keys(y.given).length ? x.startedPart : last ? x.points(pointsText(last.points)) : x.open}</span></button></li>;
        })}</ul></div>)}</details>
        <h3>{t().reading.stories}</h3>
        <p>{t().reading.how}</p>
        <ul class="stories">{STORIES.map((s) => {
          const r = state.reading?.[s.id];
          return <li key={s.id}><button type="button" onClick={() => openStory(s.id)}>
            <b lang="de">{s.title}</b><Minutes n={minutes(s.words)} />
            <span>{tr(s.author)}, {s.published}</span>
            <span class="small">{tr(s.about)}</span>
            <span class="small">{r?.done ? t().reading.read : r ? t().reading.started : t().reading.level} {tr(s.level)}</span>
          </button></li>;
        })}</ul>
      </article>
      <div class="foot"><Button forward onClick={start}>{goesOn ? x.goOnPart : x.startPart(p.minutes)}</Button></div>
    </Session>
  );
}

export function StoryText() {
  const [story] = useState<Story>(() => STORIES.find((s) => s.id === getLive().story)!);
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
    const over = el.getBoundingClientRect().bottom + 24 - sheet.current.offsetTop;
    if (over > 0) window.scrollBy({ top: over, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [tap, whole]);

  const onTap = (e: MouseEvent) => {
    if (!getSelection()?.isCollapsed) return; // the end of selecting, not a tap
    const at = (e.target as HTMLElement).closest<HTMLElement>("[data-g]")?.dataset.g?.split(",").map(Number);
    setWhole(false);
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

  const askWord = () => askAbout({
    text: sentence!.parts.filter((x) => x.g === tap!.g).map((x) => x.text).join(" … "), line: sentence!.de,
    screen: [story.title, ...text!.slice(Math.max(0, tap!.p - 1), tap!.p + 2).map((p) => p.map((s) => s.de).join(" "))].join("\n"), open: false,
  });

  return (
    <Session title={story.title} lang="de" sub={`${tr(story.author).split(" ").at(-1)}, ${story.published}`} onClose={() => { savePlace.current(); go("reading"); }}>
      <article class="read story">
        {failed ? <p>{t().reading.failed}</p>
          : text && <div class="text" lang="de" ref={body} onClick={onTap}>{text.map((p, i) => <p key={i}>{p.map((s, j) => <span key={j}>{s.parts.map((x, k) =>
            x.g === null ? x.text : <span key={k} data-g={`${i},${j},${x.g}`} class={tap && tap.p === i && tap.s === j && tap.g === x.g ? `tapped ${gender ?? ""}` : undefined}>{x.text}</span>)} </span>)}</p>)}</div>}
        {text && <><Button onClick={() => { update((s) => { (s.reading ??= {})[story.id] = { at: 0, done: true }; }); go("reading"); }}>{t().reading.done}</Button>
          <p class="small">{t().reading.source(tr(story.author), tr(story.years), story.published)} <a href={story.source} target="_blank" rel="noreferrer">{t().reading.wikisource}</a>, {t().reading.rights}</p></>}
      </article>
      {word && <aside class={`card sheet ${gender ?? "plain"}`} ref={sheet} aria-label={t().reading.meaning}>
        <div key={`${tap!.p},${tap!.s},${tap!.g}`} class="appear">
          {gender && <Articles it={gender} />}
          <div lang="de"><FitWord text={t().lemma(gender ? head!.slice(4) : head!)} /></div>
          {plural && <p class="small">{t().reading.plural} <span lang="de">{t().lemma(plural.trim())}</span></p>}
          <p class="meaning">{tr(word.meaning)}</p>
        </div>
        {whole && <p class="sheet-sentence">{tr(sentence!.meaning)}</p>}
        <div class="tools">
          <Hear text={whole ? sentence!.de : head!.split(/[,(]/)[0]} />
          <button type="button" class="link" aria-expanded={whole} onClick={() => { if (!whole) note({ k: "translate", story: story.id, sentence: sentence!.de }); setWhole(!whole); }}>{whole ? t().reading.hide : t().reading.translate}</button>
          <button type="button" class="link" onClick={askWord}>{t().ask.open}</button>
          <button type="button" class="link sheet-close" onClick={() => setTap(null)}>{t().close}</button>
        </div>
        {whole && <Report key={`${tap!.p},${tap!.s}`} id={`story:${story.id}:${sentence!.de.slice(0, 60)}`} />}
      </aside>}
    </Session>
  );
}

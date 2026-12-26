import { Fragment } from "preact";
import { useState } from "preact/hooks";
import { ALT, pieces, type Icon, type Page, type Scheme as Data, type Spot } from "../content/theory";
import { getLang, tr, type Both } from "../lib/lang";

/** An ending such as -en, and «по-русски», stay in one piece. */
export const whole = (text: string) => text.replace(/(^|[\s(*])-(?=\p{L})/gu, "$1-\u2060").replace(/([Пп]о)-(?=русски|немецки)/g, "$1-\u2060");

/** A text with highlights in it. "_" is an empty place. */
export const High = ({ text }: { text: string }) => <>{pieces(text).map((x, i) => (x.as ? <span key={i} class={`hl ${x.as}`}>{x.text}</span> : x.text.split("_").map((y, j) => <Fragment key={`${i},${j}`}>{j > 0 && <span class="hole" />}{y}</Fragment>)))}</>;
/** What stands between stars is heavier, and nothing else. */
const Bold = ({ text }: { text: string }) => <>{text.split("*").map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))}</>;
const De = ({ children, big }: { children: string; big?: true }) => <span class={big ? "big" : "de"} lang="de"><High text={children} /></span>;

const Drawing = ({ w, h, alt, class: name, children }: { w: number; h: number; alt?: Both; class?: string; children: preact.ComponentChildren }) => (
  <svg class={name} width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" {...(alt ? { role: "img", "aria-label": tr(alt) } : { "aria-hidden": "true" })}>{children}</svg>
);
const INK = "var(--ink)", PAPER = "var(--paper)", TOPIC = "var(--topic)", GREY = "color-mix(in srgb, var(--edge) 65%, var(--ground))";
const Dot = ({ x, y, r, fill = INK }: { x: number; y: number; r: number; fill?: string }) => <circle cx={x} cy={y} r={r} fill={fill} />;
const Box = ({ x, y, w, h = w, r, fill = INK }: { x: number; y: number; w: number; h?: number; r: number; fill?: string }) => <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />;

const ICONS: Record<Icon, preact.ComponentChildren> = {
  go: <><Dot x={8} y={16} r={6.5} /><path d="M8 16H58M50 8l8 8l-8 8" stroke={INK} /></>,
  new: <><circle cx="20" cy="16" r="9" stroke={INK} /><Dot x={50} y={16} r={9.75} /></>,
  stay: <Dot x={50} y={16} r={6.5} />,
};
/** Where the ball is for each preposition. The box is drawn over it for hinter. */
const box = <Box x={31} y={22} w={34} r={7} />, ball = (x: number, y: number) => <Dot x={x} y={y} r={9} fill={TOPIC} />;
const SPOTS: Record<Spot, preact.ComponentChildren> = {
  in: <>{box}{ball(48, 39)}</>, an: <>{box}{ball(74, 39)}</>, auf: <>{box}{ball(48, 13)}</>,
  über: <><Box x={31} y={28} w={34} h={28} r={7} />{ball(48, 10)}</>, unter: <><Box x={31} y={6} w={34} r={7} />{ball(48, 53)}</>, neben: <>{box}{ball(84, 47)}</>,
  vor: <>{box}{ball(57, 50)}</>, hinter: <>{ball(63, 20)}{box}</>, zwischen: <><Box x={8} y={26} w={28} h={30} r={6} /><Box x={60} y={26} w={28} h={30} r={6} />{ball(48, 41)}</>,
};

function Scheme({ s }: { s: Data }) {
  switch (s.kind) {
    case "persons": return <ul class="card topic persons-of">{s.rows.map(([de, m]) => <li key={de}><De>{de}</De><span class="lead"><High text={tr(m)} /></span></li>)}</ul>;
    case "times": return <div class="card topic times">
      <Drawing w={26} h={350} alt={ALT.times}><path d="M13 16V340M6 333l7 7l7-7" stroke={INK} /><Dot x={13} y={16} r={6} /><Box x={7} y={84} w={12} h={86} r={6} /><circle cx="13" cy="238" r="12" fill={PAPER} stroke={INK} /><Dot x={13} y={312} r={6} /></Drawing>
      <ol>{s.rows.map(([de, m, name]) => <li key={name}><De>{de}</De><span class="ends"><span>{tr(m)}</span><span lang="de">{name}</span></span></li>)}</ol>
    </div>;
    case "helpers": return <div class="slabs">{s.slabs.map(({ head, rows }, i) => <section key={head} class={`card ${i ? "" : "topic"}`}>
      <p class="big" lang="de">{head}</p>
      {rows.map(([de, m, icon]) => <p key={de} class="ends"><span><De>{de}</De><span>{tr(m)}</span></span>{icon && <Drawing w={60} h={32} alt={ALT[icon]}>{ICONS[icon]}</Drawing>}</p>)}
    </section>)}</div>;
    case "dots": return <ul class="card topic dots">{s.rows.map(([from, to]) => <li key={to[0]}>{[from, to].map((x) => x && <span key={x[0]}><De big>{x[0]}</De><span><Bold text={whole(tr(x[1]))} /></span></span>)}</li>)}</ul>;
    case "way": return <div class="card topic way">{[[null, ...s.left], s.right].map((words, i) => <ol key={i}>
      {words.map((x, j) => <li key={j}>{x && <><De>{x[0]}</De><span class="small">{tr(x[1])}</span></>}</li>)}
      {i === 1 && <li class="arrow"><Drawing w={162} h={214} alt={ALT.way}><rect x="0.75" y="0.75" width="78.5" height="34.5" rx="7.25" stroke={INK} /><path d="M79.25 17.75H118.75a40 40 0 0 1 40 40V163.75a40 40 0 0 1-40 40H90M99 194.75l-9 9l9 9" stroke={INK} /></Drawing></li>}
    </ol>)}</div>;
    case "columns": return <div class="card topic columns">{s.columns.map((c) => <div key={c.words[0]}>
      <p lang="de">{c.words.map((w, i) => <Fragment key={w}><De>{w}</De>{i === 0 && <span class="small" lang={getLang()}>{tr(c.meaning)}</span>}</Fragment>)}</p>
      <ul>{c.same.map(([de, m]) => <li key={de}><span lang="de">{de}</span><span class="small">{tr(m)}</span></li>)}</ul>
    </div>)}</div>;
    case "jobs": return <div class={`card ${s.of} jobs`}>
      <p><span class="big" lang="de">{s.noun[0]},</span><span>{tr(s.noun[1])},</span></p>
      <ul>{s.rows.map(([pronoun, rest, m]) => <li key={rest}><span class="big" lang="de">{pronoun}</span><span><De>{rest}</De><span><Bold text={tr(m)} /></span></span></li>)}</ul>
    </div>;
    case "nouns": return <ul class="slabs nouns">{s.rows.map((r) => <li key={r.of} class={`card ${r.of}`}><span class="big" lang="de">{r.of}</span><ul>{r.words.map(([de, m]) => <li key={de}><span class="lead" lang="de"><High text={de} /></span><span>{tr(m)}</span></li>)}</ul></li>)}</ul>;
    case "cases": return <div class="cases">
      <p>{s.heads.map(([name, ask]) => <span key={name}><b>{tr(ask)}</b><span lang="de">{name}</span></span>)}</p>
      <ul class="slabs">{s.rows.map((r) => <li key={r.of} class={`card ${r.of}`} lang="de">{r.cells.map((c, i) => { const [article, noun] = c.split(" "); return <span key={i} class={article.startsWith("*") ? "new" : undefined}><span class="big">{article.replaceAll("*", "")}</span> <span>{noun}</span></span>; })}</li>)}</ul>
    </div>;
    case "where": return <div class="card topic where">{s.halves.map(({ ask, de, case: name }, i) => <div key={name}>
      <p><De>{ask[0]}</De> {tr(ask[1])}</p>
      {i === 0 ? <Drawing w={130} h={89} alt={ALT.into}><Box x={41} y={0} w={89} r={18} /><Dot x={14} y={44.5} r={14} fill="var(--der)" /><path d="M28.75 44.5H41" stroke={INK} /><path d="M41.75 44.5H94M83 33.5l11 11l-11 11" stroke="var(--on-black)" /></Drawing>
        : <Drawing w={89} h={89} alt={ALT.inside}><Box x={0} y={0} w={89} r={18} /><Dot x={44.5} y={44.5} r={14} fill="var(--der)" /></Drawing>}
      <De>{de[0]}</De><span>{tr(de[1])}</span><b lang="de">{name}</b>
    </div>)}</div>;
    case "spots": return <ul class="spots">{(Object.keys(SPOTS) as Spot[]).map((name) => <li key={name}><svg viewBox="0 0 96 62" width="77" height="50" aria-hidden="true">{SPOTS[name]}</svg><span class="lead" lang="de">{name}</span><span class="small">{tr(s.meanings[name])}</span></li>)}</ul>;
    case "area": return <div class="area" role="img" aria-label={tr(s.ein ? ALT.areaEin : ALT.area)}>
      <p class="heads" lang="de"><span>Nom.</span><span>Akk.</span><span>Dativ</span></p>
      <span class="band a" /><span class="band b" /><span class="band c" /><span class="bend d" /><span class="bend e" />
      {(["der", "die", "das"] as const).map((g) => <span key={g} class={`name ${g}-row`}><span class={`hl ${g}`}>{g}</span></span>)}<span class="name plural-row">{tr(s.plural)}</span>
      <span class="big der">{s.ein ? "-er" : "-e"}</span><span class="big die">-e</span><span class="big das">{s.ein ? "-es" : "-e"}</span><span class="big all">-en</span>
    </div>;
    case "prepositions": return <ul class="card topic preps">{s.rows.map(([de, m, name]) => <li key={de} class="ends"><span><De>{de}</De><span><Bold text={tr(m)} /></span></span><span lang="de">{name}</span></li>)}</ul>;
  }
}

/** The scheme of a rule, with a switch where it has several views. `alone`: without the sentences, as in Grammatik, which has its own. */
export function Figure({ page, alone }: { page: Page; alone?: true }) {
  const [at, setAt] = useState(page.first ?? 0);
  const views = Array.isArray(page.views) ? page.views : tr(page.views), v = views[at], lead = v.lead ?? page.lead;
  return <>
    <figure>
      {views.length > 1 && <div class="switch">{views.map((x, i) => <button type="button" key={i} aria-pressed={i === at} lang={typeof x.tab === "string" ? "de" : undefined} onClick={() => setAt(i)}>{typeof x.tab === "string" ? x.tab : tr(x.tab!)}</button>)}</div>}
      <Scheme s={v.scheme} />
      {page.more && !alone && <Scheme s={page.more} />}
    </figure>
    {!alone && (lead || v.note) && <div class="says">
      {v.examples?.map(([de, m]) => <p class="lead pair-of" key={de}><span lang="de"><High text={de} /></span><span><High text={tr(m)} /></span></p>)}
      {lead && <p class="lead">{whole(tr(lead))}</p>}
      {v.note && <p>{whole(tr(v.note))}</p>}
    </div>}
  </>;
}

/** Every rule in small, for the list. Each reaches from edge to edge (0 to 60), so that they stand in one column. */
const bar = (x: number, y: number, w: number, fill = GREY, h = 10) => <Box x={x} y={y} w={w} h={h} r={3} fill={fill} />;
const SMALL: Record<string, preact.ComponentChildren> = {
  endings: <>{bar(0, 11, 38)}{bar(40, 11, 20, TOPIC)}</>,
  tenses: <><path d="M5 16H55" stroke={GREY} /><Dot x={5} y={16} r={5} fill={GREY} /><Dot x={30} y={16} r={7} fill={TOPIC} /><Dot x={55} y={16} r={5} fill={GREY} /></>,
  perfect: <><path d="M6 16H52" stroke={GREY} /><Dot x={6} y={16} r={6} fill={GREY} /><Dot x={52} y={16} r={8} fill={TOPIC} /></>,
  konjunktiv: <><Dot x={23} y={6} r={3.5} fill={TOPIC} /><Dot x={37} y={6} r={3.5} fill={TOPIC} />{bar(0, 14, 60, GREY, 12)}</>,
  position: <>{bar(0, 4, 12)}{bar(15, 4, 14, TOPIC)}{bar(32, 4, 28)}{bar(0, 19, 12)}{bar(15, 19, 28)}{bar(46, 19, 14, TOPIC)}</>,
  connectors: <>{[0, 22, 44].map((x, i) => [1, 11, 21].map((y, j) => <Fragment key={y}>{bar(x, y, 16, j === i + 1 ? TOPIC : GREY, 9)}</Fragment>))}</>,
  relative: <>{bar(0, 4, 38)}{bar(20, 19, 10, TOPIC)}{bar(33, 19, 27)}</>,
  articles: <><Dot x={8} y={16} r={8} fill="var(--der)" /><Dot x={30} y={16} r={8} fill="var(--die)" /><Dot x={52} y={16} r={8} fill="var(--das)" /></>,
  cases: <><Box x={0} y={2} w={60} h={13} r={5} fill="var(--der)" /><Box x={0} y={9} w={60} h={13} r={5} fill="var(--die)" /><Box x={0} y={17} w={60} h={13} r={5} fill="var(--das)" /></>,
  prepositions: <><Box x={0} y={7} w={18} r={4} /><Box x={42} y={7} w={18} r={4} /><Dot x={30} y={16} r={7} fill={TOPIC} /></>,
  adjectives: <path fill={TOPIC} d="M31 2H54a6 6 0 0 1 6 6V24a6 6 0 0 1-6 6H3a3 3 0 0 1-3-3V26a3 3 0 0 1 3-3H39a3 3 0 0 0 3-3V12a3 3 0 0 0-3-3H31a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" />,
  "verb-prepositions": <>{bar(0, 11, 31)}{bar(34, 11, 26, TOPIC)}</>,
};
export const Small = ({ id }: { id: string }) => <Drawing w={60} h={32}>{SMALL[id]}</Drawing>;

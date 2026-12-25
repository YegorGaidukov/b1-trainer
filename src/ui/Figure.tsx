import type { ComponentChildren } from "preact";
import { pieces, type Figure as Data } from "../content/theory";
import { tr, type Both } from "../lib/lang";
import { Arrow } from "./parts";

/** German with highlights in it. */
export const High = ({ text }: { text: string }) => <>{pieces(text).map((x, i) => (x.as ? <b key={i} class={`hl ${x.as}`}>{x.text}</b> : x.text))}</>;
const Head = ({ text }: { text: string | Both }) => (typeof text === "string" ? <span lang="de">{text}</span> : <span>{tr(text)}</span>);

/** A cell that is highlighted as a whole is filled, so that equal cells beside each other are seen as one area. */
const cell = (text: string) => { const p = pieces(text); return p.length === 1 && p[0].as ? <b class={`fill ${p[0].as}`}>{p[0].text}</b> : <High text={text} />; };

const Lines = ({ size = 72, children }: { size?: number; children: ComponentChildren }) => <svg viewBox={`0 0 ${size} ${size}`} fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">{children}</svg>;
/** Where the ball is for each preposition. The box is drawn over it for hinter. */
const SPOTS: [string, number, number][] = [["in", 36, 38], ["an", 60, 38], ["auf", 36, 14], ["über", 36, 7], ["unter", 36, 65], ["neben", 65, 38], ["vor", 44, 52], ["hinter", 53, 19], ["zwischen", 36, 38]];
const Spot = ({ name, x, y }: { name: string; x: number; y: number }) => {
  const ball = <circle class="ball" cx={x} cy={y} r="6" />, box = <rect class="box" x="20" y="21" width="33" height="33" />;
  return <Lines>{name === "zwischen" ? <><rect class="box" x="3" y="26" width="24" height="24" /><rect class="box" x="45" y="26" width="24" height="24" />{ball}</> : name === "hinter" ? <>{ball}{box}</> : <>{box}{ball}</>}</Lines>;
};

function Drawing({ f }: { f: Data }) {
  switch (f.kind) {
    case "order": return <div class="order">
      {f.heads?.map((h, i) => <span key={i} class="small"><Head text={h} /></span>)}
      {f.rows.map((r, i) => r === "move" ? <span key={i} class="move" /> : <>
        {r.label && <p class="over-row"><b lang="de">{r.label}</b>{r.note && <span class="small">{tr(r.note)}</span>}</p>}
        {r.cells.map((c, j) => <span key={`${i},${j}`} lang="de"><High text={c} /></span>)}
      </>)}
    </div>;
    case "table": return <table lang="de">
      <thead><tr>{f.heads.map((h, i) => (h ? <th key={i} scope="col">{h}</th> : <td key={i} />))}</tr></thead>
      <tbody>{f.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i === 0 && !f.heads[0] ? <th key={i} scope="row"><High text={c} /></th> : <td key={i}>{cell(c)}</td>))}</tr>)}</tbody>
    </table>;
    case "line": return <ol class="line-of">{f.stops.map((s, i) => <li key={i} class={s.now ? "now" : undefined}>{s.items.map((x) => <p key={x.de}>
      {x.name && <b lang="de">{x.name}</b>}<span class="lead" lang="de"><High text={x.de} /></span>{x.when && <span class="small">{tr(x.when)}</span>}
    </p>)}</li>)}</ol>;
    case "choose": return <ul class="choose">{f.rows.map((r) => <li key={r.de}><span>{tr(r.ask)}</span><Arrow size={20} /><span lang="de"><High text={r.de} /></span></li>)}</ul>;
    case "build": return <ul class="build">{f.rows.map((r) => <li key={r.from} lang="de"><span>{r.from}</span><Arrow size={20} /><span class="parts">{r.parts.map((p, i) => { const [x] = pieces(p); return <b key={i} class={x.as ?? "rest"}>{x.text}</b>; })}</span>{r.to && <span class="to">{r.to}</span>}</li>)}</ul>;
    case "genders": return <ul class="genders" lang="de">{f.rows.map((r) => <li key={r.g}><b class={r.g}>{r.g}</b><span>{r.words.map((w) => <span key={w}><High text={w} /></span>)}</span></li>)}</ul>;
    case "groups": return <ul class="groups" lang="de">{f.rows.map((r) => <li key={r.head}><b class="hl topic">{r.head}</b><span>{r.words.join(", ")}</span></li>)}</ul>;
    case "steps": return <ol class="steps-down">{f.rows.map((r) => <li key={r.de}><span class="lead" lang="de"><High text={r.de} /></span><span class="small">{tr(r.note)}</span></li>)}</ol>;
    case "where": return <div class="where">{([["Wohin?", "Akkusativ", "in *der:den Park*"], ["Wo?", "Dativ", "in *der:dem Park*"]] as const).map(([ask, name, de], i) => <div key={ask} lang="de">
      <b>{ask}</b>
      <Lines size={96}><rect class="box" x="40" y="22" width="52" height="52" />{i === 0 ? <><circle class="ball" cx="12" cy="48" r="8" /><path d="M24 48h40M55 39l9 9-9 9" /></> : <circle class="ball" cx="66" cy="48" r="8" />}</Lines>
      <b>{name}</b><span><High text={de} /></span>
    </div>)}</div>;
    case "spots": return <ul class="spots" lang="de">{SPOTS.map(([name, x, y]) => <li key={name}><Spot name={name} x={x} y={y} /><span>{name}</span></li>)}</ul>;
  }
}

/** A rule as a scheme. Only highlights, lines and tables, see DESIGN.md. */
export const Figure = ({ f }: { f: Data }) => <figure>{f.title && <figcaption>{tr(f.title)}</figcaption>}<Drawing f={f} /></figure>;

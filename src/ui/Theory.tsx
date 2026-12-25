import { PAGES } from "../content/theory";
import { tr } from "../lib/lang";
import { t } from "../text";
import { Figure, High } from "./Figure";
import { Button, Marked, Session } from "./parts";
import { getLive, go, openRule, useLive } from "./store";

/** An ending such as -es stays in one piece. */
const whole = (text: string) => text.replace(/\*-(?=\p{L})/gu, "*-\u2060");

export function Theory() {
  return (
    <Session title={t().theory.title} onClose={() => go("today")}>
      <article class="read">
        <ul class="stories">{PAGES.map((p) => <li key={p.id}><button type="button" onClick={() => openRule(p.id)}><b>{tr(p.title)}</b><span class="small">{tr(p.line)}</span></button></li>)}</ul>
      </article>
    </Session>
  );
}

export function Rule() {
  useLive();
  const at = Math.max(0, PAGES.findIndex((p) => p.id === getLive().rule)), page = PAGES[at], next = PAGES[at + 1];
  return (
    <Session title={t().theory.title} done={at} total={PAGES.length} onClose={() => go("theory")}>
      <article key={page.id} class="read appear">
        <div class="card topic"><h2>{tr(page.title)}</h2><p class="lead">{tr(page.line)}</p></div>
        {page.figures.map((f, i) => <Figure key={i} f={f} />)}
        {page.rules.length > 0 && <ul class="rules">{page.rules.map((r) => <li key={r.en}><Marked text={whole(tr(r))} /></li>)}</ul>}
        {page.examples.map((x) => <p class="example" key={x.de}><span lang="de"><High text={x.de} /></span><span class="small">{tr(x.meaning)}</span></p>)}
      </article>
      <div class="foot">{next ? <Button key={next.id} forward onClick={() => { openRule(next.id); window.scrollTo(0, 0); }}>{tr(next.title)}</Button> : <Button key="all" onClick={() => go("theory")}>{t().theory.all}</Button>}</div>
    </Session>
  );
}

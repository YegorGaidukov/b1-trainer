import { GROUPS, PAGES } from "../content/theory";
import { tr } from "../lib/lang";
import { t } from "../text";
import { Figure, High, Small, whole } from "./Figure";
import { Button, Marked, Session } from "./parts";
import { getLive, go, openRule, useLive } from "./store";

export function Theory() {
  return (
    <Session title={t().theory.title} onClose={() => go("today")}>
      <div class="rule-list">{GROUPS.map((g) => <ul key={g[0].id}>{g.map((p) => <li key={p.id}><button type="button" onClick={() => openRule(p.id)}><span>{tr(p.title)}</span><Small id={p.id} /></button></li>)}</ul>)}</div>
    </Session>
  );
}

export function Rule() {
  useLive();
  const at = Math.max(0, PAGES.findIndex((p) => p.id === getLive().rule)), page = PAGES[at], next = PAGES[at + 1];
  const open = (id?: string) => { if (id) openRule(id); else go("theory"); window.scrollTo(0, 0); };
  return (
    <Session title={tr(page.title)} done={at} total={PAGES.length} onClose={() => go("theory")}>
      <article key={page.id} class="read rule appear">
        <Figure page={page} />
        <div class="folds">{tr(page.folds).map((f) => <details key={f.title}><summary>{f.title}</summary>
          {f.pairs?.map(([de, m]) => <p class="ends" key={de}><b lang="de"><High text={de} /></b><span>{m}</span></p>)}
          {f.text?.map((x) => <p key={x}><Marked text={whole(x)} /></p>)}
        </details>)}</div>
      </article>
      <div class="foot"><Button key={page.id} forward onClick={() => open(next?.id)}>{next ? tr(next.title) : t().theory.all}</Button></div>
    </Session>
  );
}

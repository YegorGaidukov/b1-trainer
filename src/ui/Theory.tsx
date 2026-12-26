import { useContext } from "preact/hooks";
import { GROUPS, PAGES } from "../content/theory";
import { tr } from "../lib/lang";
import { t } from "../text";
import { Figure, High, Small, whole } from "./Figure";
import { Button, Marked, Session } from "./parts";
import { go, openRule, PageId } from "./store";

export function Theory() {
  return (
    <Session title={t().theory.title} onClose={() => go("today")}>
      <div class="rule-list">{GROUPS.map((g) => <ul key={g[0].id}>{g.map((p) => <li key={p.id}><button type="button" onClick={() => openRule(p.id)}><span>{tr(p.title)}</span><Small id={p.id} /></button></li>)}</ul>)}</div>
    </Session>
  );
}

export function Rule() {
  const id = useContext(PageId), at = Math.max(0, PAGES.findIndex((p) => p.id === id)), page = PAGES[at], next = PAGES[at + 1];
  return (
    <Session title={tr(page.title)} done={at} total={PAGES.length} onClose={() => go("theory")}>
      <article class="read rule">
        <Figure page={page} />
        <div class="folds">{tr(page.folds).map((f) => <details key={f.title}><summary>{f.title}</summary>
          {f.pairs?.map(([de, m]) => <p class="ends" key={de}><b lang="de"><High text={de} /></b><span>{m}</span></p>)}
          {f.text?.map((x) => <p key={x}><Marked text={whole(x)} /></p>)}
        </details>)}</div>
      </article>
      <div class="foot"><Button forward onClick={() => (next ? openRule(next.id) : go("theory"))}>{next ? tr(next.title) : t().theory.all}</Button></div>
    </Session>
  );
}

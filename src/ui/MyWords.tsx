import { useState } from "preact/hooks";
import { STORIES } from "../content/stories";
import { tr } from "../lib/lang";
import { cardWord, markedWords, removeWord, statusOf } from "../lib/marks";
import type { MarkedWord } from "../lib/types";
import { t } from "../text";
import { Button, Hear, Session } from "./parts";
import { explainMarked, go, note, update, useLive } from "./store";

function where(from: string): string {
  const x = t().mine.where, [kind, id] = from.split(":");
  if (kind === "part") { const [set, part] = id.split("."); return part.startsWith("s") ? x.part("Sprachbausteine", set, part.slice(1)) : x.part("Lesen", set, part); }
  if (kind === "story") return STORIES.find((s) => s.id === id)?.title ?? x.other;
  return kind === "grammar" || kind === "writing" || kind === "words" ? x[kind] : x.other;
}

/** Everything the learner marked, the newest first. */
export function MyWords() {
  const { state, apiKey, explaining, mineProblem } = useLive(), x = t().mine;
  const words = markedWords(state).sort((a, b) => b.at - a.at);
  const waits = words.some((w) => statusOf(state, w) === "waiting");
  return (
    <Session title={x.title} sub={x.count(words.length)} onClose={() => go("today")}>
      <article class="read">
        {!words.length && <p class="lead">{x.none}</p>}
        {waits && <div class="card"><p role="status">{explaining ? x.busy : mineProblem ?? (apiKey ? x.offline : x.noKey)}</p>
          {!explaining && (apiKey ? <Button quiet onClick={() => void explainMarked()}>{x.again}</Button> : <Button quiet onClick={() => go("settings")}>{t().ask.toSettings}</Button>)}</div>}
        {words.length > 0 && <ul class="mine">{words.map((w) => <Entry key={w.id} w={w} />)}</ul>}
      </article>
    </Session>
  );
}

function Entry({ w }: { w: MarkedWord }) {
  const { state } = useLive(), x = t().mine;
  const [sure, setSure] = useState(false);
  const status = statusOf(state, w), word = cardWord(state, w.same ?? w.id), forms = w.card?.extra ?? word?.extra;
  return <li>
    <h2 lang="de">{w.lemma ?? w.text}</h2>
    {forms && <p class="small">{word?.gender && `${t().words.plural} `}<span lang="de">{forms}</span></p>}
    {w.meaning && <p>{tr(w.meaning)}</p>}
    {status === "finish" ? <p class="small">{x.afterFinish}</p> : status === "waiting" && !w.meaning ? <p class="small">{x.waiting}</p> : status === "list" && <p class="small">{x.listOnly}</p>}
    <p class="sentence" lang="de">{w.sentence.slice(0, w.start)}<b>{w.text}</b>{w.sentence.slice(w.start + w.text.length)}</p>
    <p class="small">{where(w.from)}</p>
    {sure ? <div class="sure"><p>{x.sure}</p><div class="tools"><button type="button" class="link" onClick={() => { update((s) => removeWord(s, w.id)); note({ k: "mark", on: false, word: w.text, sentence: w.sentence, screen: "mine" }); }}>{x.remove}</button><button type="button" class="link" onClick={() => setSure(false)}>{x.keep}</button></div></div>
      : <div class="tools"><Hear text={`${w.lemma ?? w.text}. ${w.sentence}`} /><button type="button" class="link" onClick={() => setSure(true)}>{x.remove}</button></div>}
  </li>;
}

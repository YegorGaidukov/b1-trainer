import { CARD_ORDER, TOPICS } from "../content";
import { FORM_ORDER } from "../content/forms";
import { GAP_SETS } from "../content/gaps";
import { SETS } from "../content/reading";
import { TASKS } from "../content/writing";
import { daysBetween, niceDate } from "../lib/dates";
import { formQueue } from "../lib/forms";
import { tr } from "../lib/lang";
import { markedWords } from "../lib/marks";
import { wordQueue } from "../lib/plan";
import { nextTopic, SESSION } from "../lib/practice";
import { GAP_NOS, nextPart, PARTS, READING_NOS } from "../lib/reading";
import { stuck } from "../lib/upload";
import { emptyDay } from "../lib/state";
import { t } from "../text";
import { Arrow, Check, Minutes } from "./parts";
import { go, update, useLive, type Screen } from "./store";
import { currentTask } from "./Writing";

export function Today() {
  const { state: s, today, apiKey, upload, uploading } = useLive(), x = t().today;
  const notSent = uploading ? null : stuck(upload);
  const day = s.days[today] ?? emptyDay();
  const queue = wordQueue(s, CARD_ORDER, new Date());
  const forms = formQueue(s, FORM_ORDER, new Date());
  const topic = nextTopic(s, TOPICS);
  const task = currentTask(s);
  const part = nextPart(s, SETS, READING_NOS), gaps = nextPart(s, GAP_SETS, GAP_NOS);
  const { examDate, registerBy, registered } = s.settings;
  const left = examDate ? daysBetween(today, examDate) : null;
  const regLeft = registerBy && !registered ? daysBetween(today, registerBy) : null;
  const mine = markedWords(s).length;
  const fresh = queue.filter((q) => q.isNew).length;

  const steps: { screen: Screen; word: string; done: boolean; line?: string; more?: string; min: number }[] = [
    { screen: "words", word: "Wörter", done: queue.length === 0, line: x.words(queue.length), more: fresh ? x.fresh(fresh) : undefined, min: Math.max(1, Math.round(queue.length / 3)) },
    { screen: "tenses", word: "Zeiten", done: forms.length === 0, line: x.forms(forms.length), more: x.formsMore, min: Math.max(1, Math.round((forms.length + forms.filter((q) => q.isNew).length) / 3)) },
    { screen: "grammar", word: "Grammatik", done: day.grammar >= SESSION, line: tr(topic.title), more: tr(topic.purpose), min: 20 },
    { screen: "writing", word: "Schreiben", done: day.writing > 0, line: TASKS.find((k) => k.id === task)!.title, more: apiKey ? undefined : x.needKey, min: 30 },
    { screen: "reading", word: "Lesen", done: (day.reading ?? 0) > 0, line: t().reading.parts[part.part], more: t().reading.where(part.set, part.part), min: PARTS[part.part].minutes },
    { screen: "exam", word: "Prüfung", done: day.exam > 0, line: t().gaps.parts[gaps.part], more: t().gaps.where(gaps.set, gaps.part), min: PARTS[gaps.part].minutes },
  ];
  const next = steps.findIndex((step) => !step.done);
  const backupDue = s.settings.startedOn! !== today && daysBetween(s.settings.startedOn!, today) >= 7 && Date.now() - Math.max(s.lastBackup ?? 0, upload?.last ?? 0) > 7 * 86_400_000;

  return (
    <main class="today">
      <header class="head">
        <div><h1>{x.title}</h1><p class="sub">{x.countdown(left)}</p></div>
        <button type="button" class="link" onClick={() => go("settings")}>{t().settings}</button>
      </header>
      {regLeft !== null && <div class="note">{regLeft >= 0
        ? <p>{x.register(niceDate(registerBy!), regLeft)}</p>
        : <p>{x.registerOver(niceDate(registerBy!))}</p>}
        <button type="button" class="link" onClick={() => update((d) => { d.settings.registered = true; })}>{x.registered}</button></div>}
      {s.placement === "todo" && <div class="note"><p>{x.placement}</p><button type="button" class="link" onClick={() => go("placement")}>{x.takePlacement}</button></div>}
      {backupDue && <div class="note"><p>{x.backup}</p><button type="button" class="link" onClick={() => go("settings")}>{x.saveCopy}</button></div>}
      {notSent && <div class="note"><p>{x.notSent} {t().set.data.why[notSent]}</p><button type="button" class="link" onClick={() => go("settings")}>{t().settings}</button></div>}
      {next < 0 && <p class="lead">{x.allDone}</p>}
      <ol class="stack">
        {steps.map((step, i) => (
          <li key={step.screen} data-topic={step.screen} class={step.done ? "done" : i === next ? "topic next" : "topic"}>
            <button type="button" onClick={() => go(step.screen)}>
              {step.done ? <span class="row"><span class="word" lang="de">{step.word}</span><span class="line"><span class="hidden">{step.screen === "words" || step.screen === "tenses" ? x.doneNow : t().doneToday}</span><Check /></span></span>
                : i === next ? <>
                  <span class="top"><span class="line">{step.line}{step.more && <><br />{step.more}</>}</span><Arrow size={34} /></span>
                  <span class="row"><span class="word" lang="de">{step.word}</span><Minutes n={step.min} /></span>
                </> : <>
                  <span class="row"><span class="word" lang="de">{step.word}</span><Minutes n={step.min} /></span>
                  {step.line && <span class="line">{step.line}</span>}
                </>}
            </button>
          </li>
        ))}
        {mine > 0 && <li class="extra"><button type="button" onClick={() => go("mine")}>
          <span class="row"><span class="word" lang="de">Meine Wörter</span><span class="line">{t().mine.count(mine)}</span></span>
        </button></li>}
        <li class="extra"><button type="button" onClick={() => go("stories")}>
          <span class="row"><span class="word" lang="de">Geschichten</span></span>
        </button></li>
      </ol>
    </main>
  );
}

import { CARD_ORDER, TOPICS } from "../content";
import { FORM_ORDER } from "../content/forms";
import { GAP_SETS } from "../content/gaps";
import { LISTENING_SETS } from "../content/listening";
import { SETS } from "../content/reading";
import { TASKS } from "../content/writing";
import { daysBetween, niceDate } from "../lib/dates";
import { formQueue } from "../lib/forms";
import { tr } from "../lib/lang";
import { markedWords } from "../lib/marks";
import { dayPlan, examParts, hearNext, wordQueue } from "../lib/plan";
import { nextTopic, SESSION } from "../lib/practice";
import { GAP_NOS, HEARD_NOS, nextPart, PARTS, READING_NOS } from "../lib/reading";
import { askedIn } from "../lib/round";
import { stuck } from "../lib/upload";
import { emptyDay } from "../lib/state";
import type { Round } from "../lib/types";
import { t } from "../text";
import { Arrow, Check, Minutes } from "./parts";
import { go, update, useLive, type Screen } from "./store";
import { openForms } from "./Tenses";
import { openWords } from "./Words";
import { currentTask } from "./Writing";

export function Today() {
  const { state: s, today, apiKey, upload, uploading } = useLive(), x = t().today;
  const notSent = uploading ? null : stuck(upload);
  const day = s.days[today] ?? emptyDay();
  // A round left halfway goes on, with the words that were missed. One the learner started after the plan does not make the day unfinished again.
  const planned = <Q,>(plan: Q[], round: Round | null) => (round && (plan.length || !round.extra) ? { round, queue: askedIn(round) } : { round: null, queue: plan });
  const { queue, round } = planned(wordQueue(s, CARD_ORDER, new Date()), openWords(s, today));
  const { queue: forms, round: formRound } = planned(formQueue(s, FORM_ORDER, new Date()), openForms(s, today));
  const room = dayPlan(s, today), read = day.reading ?? 0, practised = examParts(day);
  const topic = nextTopic(s, TOPICS);
  const task = currentTask(s);
  const part = nextPart(s, SETS, READING_NOS), gaps = nextPart(s, GAP_SETS, GAP_NOS), heard = nextPart(s, LISTENING_SETS, HEARD_NOS);
  const exam = hearNext(s, today) ? { line: t().heard.parts[heard.part], more: t().heard.where(heard.set, heard.part), part: heard.part } : { line: t().gaps.parts[gaps.part], more: t().gaps.where(gaps.set, gaps.part), part: gaps.part };
  const { examDate, registerBy, registered } = s.settings;
  const left = examDate ? daysBetween(today, examDate) : null;
  const regLeft = registerBy && !registered ? daysBetween(today, registerBy) : null;
  const mine = markedWords(s).length;
  const fresh = queue.filter((q) => q.isNew).length;

  const all: { screen: Screen; word: string; done: boolean; /** Not today. It is still there to open. */ later?: boolean; line?: string; more?: string; min: number }[] = [
    { screen: "words", word: "Wörter", done: queue.length === 0, line: round ? x.wordsLeft(queue.length) : x.words(queue.length), more: fresh ? x.fresh(fresh) : undefined, min: Math.max(1, Math.round(queue.length / 3)) },
    { screen: "tenses", word: "Zeiten", done: forms.length === 0, line: formRound ? x.formsLeft(forms.length) : x.forms(forms.length), more: x.formsMore, min: Math.max(1, Math.round((forms.length + forms.filter((q) => q.isNew).length) / 3)) },
    { screen: "grammar", word: "Grammatik", done: day.grammar >= SESSION, line: tr(topic.title), more: tr(topic.purpose), min: 20 },
    { screen: "writing", word: "Schreiben", done: day.writing > 0, later: !room.writing, line: TASKS.find((k) => k.id === task)!.title, more: apiKey ? undefined : x.needKey, min: 30 },
    { screen: "reading", word: "Lesen", done: read > 0 && read >= room.parts, later: !room.parts, line: t().reading.parts[part.part], more: t().reading.where(part.set, part.part), min: PARTS[part.part].minutes * Math.max(1, room.parts - read) },
    { screen: "exam", word: "Prüfung", done: practised > 0 && practised >= room.parts, later: !room.parts, line: exam.line, more: exam.more, min: PARTS[exam.part].minutes * Math.max(1, room.parts - practised) },
  ];
  const steps = all.filter((step) => step.done || !step.later), later = all.filter((step) => step.later && !step.done);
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
      {(s.placement === "todo" || s.test) && <div class="note"><p>{s.test ? x.placementLeft(s.test.items.length + s.test.words.length - s.test.at) : x.placement}</p><button type="button" class="link" onClick={() => go("placement")}>{s.test ? x.goOnPlacement : x.takePlacement}</button></div>}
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
        {later.map((step) => <li key={step.screen} class="extra"><button type="button" onClick={() => go(step.screen)}>
          <span class="row"><span class="word" lang="de">{step.word}</span><span class="line">{x.later}</span></span>
        </button></li>)}
        {mine > 0 && <li class="extra"><button type="button" onClick={() => go("mine")}>
          <span class="row"><span class="word" lang="de">Meine Wörter</span><span class="line">{t().mine.count(mine)}</span></span>
        </button></li>}
        <li class="extra"><button type="button" onClick={() => go("theory")}>
          <span class="row"><span class="word" lang="de">Theorie</span></span>
        </button></li>
        <li class="extra"><button type="button" onClick={() => go("stories")}>
          <span class="row"><span class="word" lang="de">Geschichten</span></span>
        </button></li>
      </ol>
    </main>
  );
}

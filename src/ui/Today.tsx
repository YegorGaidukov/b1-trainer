import { LEARNING_ORDER, TOPICS } from "../content";
import { STORIES } from "../content/stories";
import { TASKS } from "../content/writing";
import { daysBetween, niceDate } from "../lib/dates";
import { wordQueue } from "../lib/plan";
import { nextTopic, SESSION } from "../lib/practice";
import { emptyDay } from "../lib/state";
import { Button, FitWord } from "./parts";
import { go, update, useLive, type Screen } from "./store";
import { currentTask } from "./Writing";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function Today() {
  const { state: s, today, apiKey } = useLive();
  const day = s.days[today] ?? emptyDay();
  const queue = wordQueue(s, LEARNING_ORDER, new Date());
  const topic = nextTopic(s, TOPICS);
  const task = currentTask(s);
  const { examDate, registerBy, registered, place } = s.settings;
  const left = examDate ? daysBetween(today, examDate) : null;
  const regLeft = registerBy && !registered ? daysBetween(today, registerBy) : null;
  const fresh = queue.filter((q) => q.isNew).length;

  const steps: { screen: Screen; word: string; done: boolean; line: string }[] = [
    { screen: "words", word: "Wörter", done: queue.length === 0, line: queue.length ? `${plural(queue.length, "word")}${fresh ? `, ${fresh} new` : ""}, about ${Math.max(1, Math.round(queue.length / 3))} min` : "Words done for now" },
    { screen: "grammar", word: "Grammatik", done: day.grammar >= SESSION, line: day.grammar >= SESSION ? "Grammar done for today" : `Grammar: ${topic.title.toLowerCase()}, about 20 min` },
    { screen: "writing", word: "Schreiben", done: day.writing > 0, line: day.writing > 0 ? "Writing done for today" : `Writing: ${TASKS.find((t) => t.id === task)!.title}, 30 min` },
    { screen: "exam", word: "Prüfung", done: day.exam > 0, line: day.exam > 0 ? "Exam practice done for today" : "Exam practice: reading and listening, 20 min" },
  ];
  const next = steps.findIndex((x) => !x.done);
  const backupDue = s.settings.startedOn! !== today && daysBetween(s.settings.startedOn!, today) >= 7 && (!s.lastBackup || Date.now() - s.lastBackup > 7 * 86_400_000);

  const reading = s.reading ?? {};
  const story = STORIES.find((x) => reading[x.id] && !reading[x.id].done) ?? STORIES.find((x) => !reading[x.id]);

  const notes = [regLeft !== null, s.placement === "todo", backupDue].filter(Boolean).length;

  return (
    <main class="today">
      <header class="top">
        <p>{left === null ? "No exam date yet" : left > 1 ? <><b>{left} days</b> until the exam</> : left === 1 ? <b>The exam is tomorrow</b> : left === 0 ? <b>The exam is today. Viel Erfolg!</b> : <b>The exam is over</b>}</p>
        <button type="button" class="link" onClick={() => go("settings")}>Settings</button>
      </header>
      {regLeft !== null && <div class="note">{regLeft >= 0
        ? <p>Register{place && ` at ${place}`} by {niceDate(registerBy!)}. {regLeft === 0 ? "That is today." : `${plural(regLeft, "day")} left.`}</p>
        : <p>The last day to register was {niceDate(registerBy!)}. Ask the exam centre if a place is still free.</p>}
        <button type="button" class="link" onClick={() => update((d) => { d.settings.registered = true; })}>I have registered</button></div>}
      {s.placement === "todo" && <div class="note"><p>The starting test takes 15 minutes and puts your weakest topics first.</p><button type="button" class="link" onClick={() => go("placement")}>Take the starting test</button></div>}
      {backupDue && <div class="note"><p>Your progress is only on this iPhone. Save a copy.</p><button type="button" class="link" onClick={() => go("settings")}>Save a copy</button></div>}
      <h1 class="hidden">Today</h1>
      <ol class="stack">
        {steps.map((x, i) => (
          <li key={x.screen} class={x.done ? "done" : i === next ? "next" : ""}>
            <button type="button" onClick={() => go(x.screen)}>
              <span lang="de"><FitWord text={x.word} size={notes ? 66 : 92} max={104} weight={x.done ? 200 : i === next ? 900 : 560} /></span>
              <span class="line">{x.line}</span>
            </button>
          </li>
        ))}
      </ol>
      {!apiKey && steps[next]?.screen === "writing" && <p class="small">Corrections need your API key. Add it in Settings.</p>}
      <button type="button" class="extra" onClick={() => go("reading")}><b lang="de">Lesen</b><span>{!story ? "Short stories" : <>{reading[story.id] ? "Continue" : "A short story"}: <span lang="de">{story.title}</span></>}</span></button>
      <div class="foot">{next < 0 ? <p class="lead">Done for today. Bis morgen!</p> : <Button onClick={() => go(steps[next].screen)}>{["Start with words", "Start grammar", "Start writing", "Start exam practice"][next]}</Button>}</div>
    </main>
  );
}

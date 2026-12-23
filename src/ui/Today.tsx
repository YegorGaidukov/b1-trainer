import { LEARNING_ORDER, TOPICS } from "../content";
import { STORIES } from "../content/stories";
import { TASKS } from "../content/writing";
import { daysBetween, niceDate } from "../lib/dates";
import { wordQueue } from "../lib/plan";
import { nextTopic, SESSION } from "../lib/practice";
import { emptyDay } from "../lib/state";
import { Arrow, Check, Minutes } from "./parts";
import { minutes } from "./Reading";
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

  const steps: { screen: Screen; word: string; done: boolean; line: string; more?: string; min: number }[] = [
    { screen: "words", word: "Wörter", done: queue.length === 0, line: plural(queue.length, "word"), more: fresh ? `${fresh} new` : undefined, min: Math.max(1, Math.round(queue.length / 3)) },
    { screen: "grammar", word: "Grammatik", done: day.grammar >= SESSION, line: topic.title, more: topic.purpose, min: 20 },
    { screen: "writing", word: "Schreiben", done: day.writing > 0, line: TASKS.find((t) => t.id === task)!.title, more: apiKey ? undefined : "Corrections need your API key. Add it in Settings.", min: 30 },
    { screen: "exam", word: "Prüfung", done: day.exam > 0, line: "Reading and listening", min: 20 },
  ];
  const next = steps.findIndex((x) => !x.done);
  const backupDue = s.settings.startedOn! !== today && daysBetween(s.settings.startedOn!, today) >= 7 && (!s.lastBackup || Date.now() - s.lastBackup > 7 * 86_400_000);

  const reading = s.reading ?? {};
  const story = STORIES.find((x) => reading[x.id] && !reading[x.id].done) ?? STORIES.find((x) => !reading[x.id]);

  const countdown = left === null ? "No exam date yet" : left > 1 ? `${left} days until the exam` : left === 1 ? "The exam is tomorrow" : left === 0 ? "The exam is today. Viel Erfolg!" : "The exam is over";

  return (
    <main class="today">
      <header class="head">
        <div><h1>Today</h1><p class="sub">{countdown}</p></div>
        <button type="button" class="link" onClick={() => go("settings")}>Settings</button>
      </header>
      {regLeft !== null && <div class="note">{regLeft >= 0
        ? <p>Register{place && ` at ${place}`} by {niceDate(registerBy!)}. {regLeft === 0 ? "That is today." : `${plural(regLeft, "day")} left.`}</p>
        : <p>The last day to register was {niceDate(registerBy!)}. Ask the exam centre if a place is still free.</p>}
        <button type="button" class="link" onClick={() => update((d) => { d.settings.registered = true; })}>I have registered</button></div>}
      {s.placement === "todo" && <div class="note"><p>The starting test takes 15 minutes and puts your weakest topics first.</p><button type="button" class="link" onClick={() => go("placement")}>Take the starting test</button></div>}
      {backupDue && <div class="note"><p>Your progress is only on this iPhone. Save a copy.</p><button type="button" class="link" onClick={() => go("settings")}>Save a copy</button></div>}
      {next < 0 && <p class="lead">Done for today. Bis morgen!</p>}
      <ol class="stack">
        {steps.map((x, i) => (
          <li key={x.screen} class={x.done ? "done" : i === next ? "next" : x.screen}>
            <button type="button" onClick={() => go(x.screen)}>
              {x.done ? <span class="row"><span class="word" lang="de">{x.word}</span><span class="line">{x.screen === "words" ? "Done for now" : "Done for today"} <Check /></span></span>
                : i === next ? <>
                  <span class="top"><span class="line">{x.line}{x.more && <><br />{x.more}</>}</span><Arrow size={34} /></span>
                  <span class="row"><span class="word" lang="de">{x.word}</span><Minutes n={x.min} /></span>
                </> : <>
                  <span class="row"><span class="word" lang="de">{x.word}</span><Minutes n={x.min} /></span>
                  <span class="line">{x.line}</span>
                </>}
            </button>
          </li>
        ))}
        <li class="reading"><button type="button" onClick={() => go("reading")}>
          <span class="row"><span class="word" lang="de">Lesen</span>{story && <Minutes n={minutes(story.words)} />}</span>
          <span class="line">{!story ? "Short stories" : <>{reading[story.id] ? "Continue" : "A short story"}: <span lang="de">{story.title}</span></>}</span>
        </button></li>
      </ol>
    </main>
  );
}

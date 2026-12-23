import { useState } from "preact/hooks";
import { dayKey } from "../lib/dates";
import { Button, FitWord } from "./parts";
import { go, update } from "./store";

export function Setup() {
  const [exam, setExam] = useState(""), [place, setPlace] = useState(""), [by, setBy] = useState("");
  const [minutes, setMinutes] = useState<60 | 90 | 120>(90);
  const today = dayKey(new Date());
  const begin = () => {
    update((s) => { s.settings = { ...s.settings, examDate: exam || null, place: place.trim(), registerBy: by || null, minutes, startedOn: today }; });
    go("placement");
  };
  return (
    <main class="page">
      <div class="card lilac"><FitWord as="h1" text="Los geht’s" />
      <p class="lead">Words, grammar and writing for the B1 exam, a little every day. Tell the app about your exam and it plans the rest.</p></div>
      <form onSubmit={(e) => { e.preventDefault(); begin(); }}>
        <label>Exam date<input type="date" min={today} value={exam} onInput={(e) => setExam(e.currentTarget.value)} /></label>
        <label>Where<input value={place} autocomplete="off" onInput={(e) => setPlace(e.currentTarget.value)} /></label>
        <label>Last day to register<input type="date" value={by} onInput={(e) => setBy(e.currentTarget.value)} /></label>
        <fieldset><legend>Time per day</legend>
          <div class="choice">{([60, 90, 120] as const).map((m) => <label key={m}><input type="radio" name="m" checked={minutes === m} onChange={() => setMinutes(m)} /><span>{m} min</span></label>)}</div>
        </fieldset>
        <p class="small">No date yet? Leave it empty and add it later in Settings.</p>
        <Button forward type="submit">Start</Button>
      </form>
    </main>
  );
}

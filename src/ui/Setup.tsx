import { useState } from "preact/hooks";
import { dayKey } from "../lib/dates";
import { t } from "../text";
import { Button, FitWord } from "./parts";
import { Language } from "./Settings";
import { go, update, useLive } from "./store";

export function Setup() {
  const [exam, setExam] = useState(""), [place, setPlace] = useState(""), [by, setBy] = useState("");
  const [minutes, setMinutes] = useState<60 | 90 | 120>(90);
  const today = dayKey(new Date()), x = t().setup;
  useLive(); // draws again when the language changes
  const begin = () => {
    update((s) => { s.settings = { ...s.settings, examDate: exam || null, place: place.trim(), registerBy: by || null, minutes, startedOn: today }; });
    go("placement");
  };
  return (
    <main class="page">
      <div class="card lilac"><FitWord as="h1" text="Los geht’s" />
      <p class="lead">{x.intro}</p></div>
      <form onSubmit={(e) => { e.preventDefault(); begin(); }}>
        <Language />
        <label>{t().examDate}<input type="date" class={exam ? "" : "no-date"} placeholder={t().pickDate} min={today} value={exam} onInput={(e) => setExam(e.currentTarget.value)} /></label>
        <label>{t().place}<input placeholder={t().placeHint} value={place} autocomplete="off" onInput={(e) => setPlace(e.currentTarget.value)} /></label>
        <label>{t().registerBy}<input type="date" class={by ? "" : "no-date"} placeholder={t().pickDate} value={by} onInput={(e) => setBy(e.currentTarget.value)} /></label>
        <fieldset><legend>{t().timePerDay}</legend>
          <div class="choice">{([60, 90, 120] as const).map((m) => <label key={m}><input type="radio" name="m" checked={minutes === m} onChange={() => setMinutes(m)} /><span>{m} {t().min}</span></label>)}</div>
        </fieldset>
        <p class="small">{x.noDate}</p>
        <Button forward type="submit">{x.start}</Button>
      </form>
    </main>
  );
}

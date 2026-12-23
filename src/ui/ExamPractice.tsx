import { emptyDay } from "../lib/state";
import { Arrow, Button, Session } from "./parts";
import { go, log, update, useLive } from "./store";

const LINKS = [
  { href: "https://www.telc.net/sprachpruefungen/deutsch/zertifikat-deutsch-telc-deutsch-b1/", name: "telc practice test", text: "The official free test with audio files. Do one part at a time, and keep the listening part for a quiet moment." },
  { href: "https://learngerman.dw.com/en/learn-german/s-9528", name: "Nicos Weg", text: "Free video course by Deutsche Welle. Choose level B1. One lesson is about 15 minutes." },
  { href: "https://www.vhs-lernportal.de/", name: "vhs-Lernportal", text: "Free B1 German course by the adult education centres, with reading and listening. You need a free account there." },
];

export function ExamPractice() {
  const { state, today } = useLive();
  const done = (state.days[today] ?? emptyDay()).exam > 0;
  return (
    <Session title="Exam practice" onClose={() => go("today")}>
      <article class="read">
        <h2>Reading and listening</h2>
        <p class="lead">Together they are half of your points. Do 20 minutes with one of these, then tick it off here.</p>
        <ul class="card stone links">{LINKS.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer"><span>{l.name} <Arrow size={26} /></span><span>{l.text}</span></a></li>)}</ul>
        <h3>How the exam works</h3>
        <ul class="rules">
          <li>Reading and grammar: 90 minutes, 105 points.</li><li>Listening: about 30 minutes, 75 points.</li><li>Writing one email: 30 minutes, 45 points.</li><li>Speaking with a partner: about 15 minutes after 20 minutes to prepare, 75 points.</li>
          <li>To pass you need 60 percent in the written part (135 of 225) and 60 percent in the speaking part (45 of 75).</li>
        </ul>
      </article>
      <div class="foot"><Button disabled={done} onClick={() => { update((s) => log(s, { exam: 1 })); go("today"); }}>{done ? "Done for today" : "I practised today"}</Button></div>
    </Session>
  );
}

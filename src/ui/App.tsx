import { ExamPractice } from "./ExamPractice";
import { Grammar } from "./Grammar";
import { Placement } from "./Placement";
import { Reading } from "./Reading";
import { Settings } from "./Settings";
import { Setup } from "./Setup";
import { useLive } from "./store";
import { Today } from "./Today";
import { Words } from "./Words";
import { Writing } from "./Writing";

const SCREENS = { today: Today, words: Words, grammar: Grammar, writing: Writing, exam: ExamPractice, reading: Reading, settings: Settings, placement: Placement };

export function App() {
  const l = useLive();
  if (l.broken) return <main class="page"><h1>Your progress could not be opened</h1><p>Nothing is lost. Close the app completely and open it again. If this keeps happening, restart your iPhone.</p></main>;
  if (!l.ready) return null;
  const Screen = l.state.settings.startedOn ? SCREENS[l.screen] : Setup;
  return <>{l.saveFailed && <p class="alert" role="alert">Your last change could not be saved. Check that your iPhone has free storage.</p>}<Screen /><p id="announce" class="hidden" role="status" /></>;
}

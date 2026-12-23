import { ExamPractice } from "./ExamPractice";
import { Grammar } from "./Grammar";
import { Placement } from "./Placement";
import { Reading, StoryText } from "./Reading";
import { Settings } from "./Settings";
import { Setup } from "./Setup";
import { Stack } from "./Stack";
import { useLive } from "./store";
import { Today } from "./Today";
import { Words } from "./Words";
import { Writing } from "./Writing";

const SCREENS = { setup: Setup, today: Today, words: Words, grammar: Grammar, writing: Writing, exam: ExamPractice, reading: Reading, story: StoryText, settings: Settings, placement: Placement };

const parent = (screen: string) => (screen === "story" ? "reading" : screen === "today" || screen === "setup" ? null : "today");

export function App() {
  const l = useLive();
  if (l.broken) return <main class="page"><h1>Your progress could not be opened</h1><p>Nothing is lost. Close the app completely and open it again. If this keeps happening, restart your iPhone.</p></main>;
  if (!l.ready) return null;
  return <>{l.saveFailed && <p class="alert" role="alert">Your last change could not be saved. Check that your iPhone has free storage.</p>}<Stack screen={l.state.settings.startedOn ? l.screen : "setup"} screens={SCREENS} parent={parent} /><p id="announce" class="hidden" role="status" /></>;
}

import { t } from "../text";
import { ExamPractice } from "./ExamPractice";
import { GapsPart } from "./GapsPart";
import { Grammar } from "./Grammar";
import { MyWords } from "./MyWords";
import { Placement } from "./Placement";
import { Reading } from "./Reading";
import { ReadingPart } from "./ReadingPart";
import { Settings } from "./Settings";
import { Setup } from "./Setup";
import { Sidekick } from "./Sidekick";
import { Stack } from "./Stack";
import { useLive } from "./store";
import { Stories, StoryText } from "./Stories";
import { Tenses } from "./Tenses";
import { Rule, Theory } from "./Theory";
import { Today } from "./Today";
import { Touch } from "./Touch";
import { Words } from "./Words";
import { Writing } from "./Writing";

const SCREENS = { setup: Setup, today: Today, words: Words, tenses: Tenses, grammar: Grammar, writing: Writing, exam: ExamPractice, gaps: GapsPart, reading: Reading, part: ReadingPart, stories: Stories, story: StoryText, mine: MyWords, theory: Theory, rule: Rule, settings: Settings, placement: Placement };

const parent = (screen: string) => (screen === "part" ? "reading" : screen === "gaps" ? "exam" : screen === "story" ? "stories" : screen === "rule" ? "theory" : screen === "today" || screen === "setup" ? null : "today");

export function App() {
  const l = useLive();
  if (l.broken) return <main class="page"><h1>{t().app.broken}</h1><p>{t().app.brokenMore}</p></main>;
  if (!l.ready) return null;
  return <>{l.saveFailed && <p class="alert" role="alert">{t().app.saveFailed}</p>}<Stack screen={l.state.settings.startedOn ? l.screen : "setup"} screens={SCREENS} parent={parent} /><Touch /><Sidekick /><p id="announce" class="hidden" role="status" /></>;
}

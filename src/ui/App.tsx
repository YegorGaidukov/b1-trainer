import { PAGES } from "../content/theory";
import { t } from "../text";
import { ExamPractice } from "./ExamPractice";
import { GapsPart } from "./GapsPart";
import { Grammar } from "./Grammar";
import { HeardPart } from "./HeardPart";
import { MyWords } from "./MyWords";
import { Placement } from "./Placement";
import { Reading } from "./Reading";
import { ReadingPart } from "./ReadingPart";
import { Settings } from "./Settings";
import { Setup } from "./Setup";
import { Sidekick } from "./Sidekick";
import { Stack } from "./Stack";
import { openRule, useLive } from "./store";
import { Stories, StoryText } from "./Stories";
import { Tenses } from "./Tenses";
import { Rule, Theory } from "./Theory";
import { Today } from "./Today";
import { Touch } from "./Touch";
import { Words } from "./Words";
import { Writing } from "./Writing";

const SCREENS = { setup: Setup, today: Today, words: Words, tenses: Tenses, grammar: Grammar, writing: Writing, exam: ExamPractice, gaps: GapsPart, heard: HeardPart, reading: Reading, part: ReadingPart, stories: Stories, story: StoryText, mine: MyWords, theory: Theory, rule: Rule, settings: Settings, placement: Placement };

const parent = (screen: string) => (screen === "part" ? "reading" : screen === "gaps" || screen === "heard" ? "exam" : screen === "story" ? "stories" : screen.startsWith("rule/") ? "theory" : screen === "today" || screen === "setup" ? null : "today");
/** The rules of Theorie lie next to each other. */
const beside = (screen: string, by: 1 | -1) => { const at = PAGES.findIndex((p) => `rule/${p.id}` === screen), page = at < 0 ? undefined : PAGES[at + by]; return page ? `rule/${page.id}` : null; };
const openBeside = (screen: string) => openRule(screen.slice("rule/".length));

export function App() {
  const l = useLive();
  if (l.broken) return <main class="page"><h1>{t().app.broken}</h1><p>{t().app.brokenMore}</p></main>;
  if (!l.ready) return null;
  return <>{l.saveFailed && <p class="alert" role="alert">{t().app.saveFailed}</p>}<Stack screen={!l.state.settings.startedOn ? "setup" : l.screen === "rule" ? `rule/${l.rule}` : l.screen} screens={SCREENS} parent={parent} beside={beside} open={openBeside} /><Touch /><Sidekick /><p id="announce" class="hidden" role="status" /></>;
}

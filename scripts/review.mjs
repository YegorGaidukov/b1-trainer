// Sums up the learning log for a review: node scripts/review.mjs <folder of b1-trainer-data> [first day, like 2026-12-24]
// The data is private and stays in its own repository. Never copy it or this output into this one.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const [folder, since = ""] = process.argv.slice(2);
if (!folder || !existsSync(join(folder, "log"))) { console.error("Usage: node scripts/review.mjs <folder with log/ and progress.json> [first day]"); process.exit(1); }

const log = readdirSync(join(folder, "log")).filter((f) => f.endsWith(".jsonl") && f.slice(0, 10) >= since).sort()
  .flatMap((f) => readFileSync(join(folder, "log", f), "utf8").split("\n").filter(Boolean).map((l) => ({ day: f.slice(0, 10), ...JSON.parse(l) })));
const of = (...kinds) => log.filter((e) => kinds.includes(e.k));
const group = (list, by) => { const m = new Map(); for (const e of list) { const k = by(e); m.set(k, [...(m.get(k) ?? []), e]); } return [...m]; };
const bySize = (groups) => groups.sort((a, b) => b[1].length - a[1].length);
const median = (list) => { const s = list.filter((x) => x !== undefined).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : "-"; };
const percent = (list) => `${Math.round((list.filter((e) => e.ok).length / list.length) * 100)}%`;
const title = (text) => console.log(`\n## ${text}\n`);
const table = (head, rows) => { if (!rows.length) return console.log("Nothing yet."); for (const r of [head, head.map(() => "---"), ...rows]) console.log(`| ${r.map((c) => String(c ?? "").replace(/\|/g, "/").replace(/\n/g, " ")).join(" | ")} |`); };
const right = (groups) => groups.map(([k, l]) => [k, l.length, percent(l), median(l.map((e) => e.s)), l.filter((e) => e.skipped).length]);
const RIGHT = ["answers", "right", "median seconds", "don't know"];
/** What was given instead of the right answer, the most frequent first. */
const wrong = (l) => bySize(group(l.filter((e) => !e.ok), (e) => (e.skipped ? "(don't know)" : e.said))).map(([said, x]) => (x.length > 1 ? `${said} ×${x.length}` : said)).join("; ");
const missed = (groups) => bySize(groups.map(([k, l]) => [k, l.filter((e) => !e.ok), l])).filter(([, w]) => w.length).slice(0, 30).map(([k, w, l]) => [k, `${w.length} of ${l.length}`, wrong(l)]);

// Repeats inside one session are practice, so they would make the numbers look better than they are.
const words = of("word").filter((e) => e.first), forms = of("form").filter((e) => e.first), all = [...words, ...forms, ...of("grammar")];
console.log(`# Learning log${since && ` since ${since}`}\n\n${log.length} lines, ${new Set(log.map((e) => e.day)).size} days`);
title("Days");
table(["day", ...RIGHT, "looked up", "asked Mephi"], group(log, (e) => e.day).map(([day, l]) => { const a = all.filter((e) => e.day === day); return [day, a.length, a.length ? percent(a) : "-", median(a.map((e) => e.s)), a.filter((e) => e.skipped).length, l.filter((e) => e.k === "lookup").length, l.filter((e) => e.k === "ask").length]; }));
title("Versions of the app");
table(["version", ...RIGHT], right(group(all, (e) => e.v)));
title("Words by what is asked, without new ones");
table(["stage", ...RIGHT], right(group(words.filter((e) => !e.fresh), (e) => e.stage)));
title("Typed German words with and without a hint");
table(["hint", ...RIGHT], right(group(words.filter((e) => !e.fresh && ["type", "sentence"].includes(e.stage)), (e) => (e.hint ? "with" : "without"))));
title("Words that needed a hint most");
table(["card", "hints", "missed anyway"], bySize(group(of("word").filter((e) => e.hint), (e) => e.card)).slice(0, 30).map(([k, l]) => [k, l.length, l.filter((e) => !e.ok).length]));
title("Hooks the learner wrote");
table(["day", "card", "hook"], of("hook").map((e) => [e.day, e.card, e.text || "(back to the one of the app)"]));
title("Kinds of mistakes in words, verb forms and grammar");
table(["kind", "times", "counted as right"], bySize(group(all.filter((e) => e.note || !e.ok), (e) => (e.skipped ? "don't know" : e.slip ? `wrong ${e.slip}` : e.note ?? "wrong"))).map(([k, l]) => [k, l.length, l.filter((e) => e.ok).length]));
title("Words missed most");
table(["card", "missed", "given instead"], missed(group(of("word"), (e) => e.card)));
title("Translations the app did not know, but the learner did");
table(["card", "answers"], group(of("word").filter((e) => e.own), (e) => e.card).map(([k, l]) => [k, [...new Set(l.map((e) => e.said))].join("; ")]));
title("Verb forms by tense, without new ones");
table(["tense", ...RIGHT], right(group(forms.filter((e) => !e.fresh), (e) => e.card.split(":")[2])));
title("Verb forms missed most");
table(["form", "missed", "given instead"], missed(group(of("form"), (e) => `${e.card.slice(2)} ${e.person}`)));
title("Sentences typed after a mistake in a verb form");
table(["form", "times", "sentences", "typed instead"], bySize(group(of("practice"), (e) => `${e.card.slice(2)} ${e.person ?? e.form}`)).map(([k, l]) => [k, l.length, l.map((e) => `${e.typed} of ${e.of}`).join(", "), l.flatMap((e) => e.slips).join("; ")]));
title("Grammar topics");
table(["topic", ...RIGHT], right(group(of("grammar"), (e) => e.topic)));
title("Exercises missed most");
table(["exercise", "missed", "given instead"], missed(group(of("grammar"), (e) => e.id)));
title("Words looked up in stories");
table(["word", "times", "story"], bySize(group(of("lookup"), (e) => e.word)).slice(0, 40).map(([w, l]) => [w, l.length, [...new Set(l.map((e) => e.story))].join(", ")]));
title("Words marked");
table(["day", "word", "where", "sentence"], group(of("mark"), (e) => `${e.word}|${e.sentence}`).map(([, l]) => l.at(-1)).filter((e) => e.on).map((e) => [e.day, e.word, e.screen, e.sentence]));
title("Questions to Mephi");
table(["day", "screen", "selected", "line", "question"], of("ask").map((e) => [e.day, e.screen, e.text, e.line === e.text ? "" : e.line, e.question ?? e.by]));
const parts = of("reading", "gaps", "listening");
title("Lesen, Sprachbausteine and Hören as in the exam");
table(["day", "set and part", "points", "minutes", "missed: given instead of right"], parts.map((e) => [e.day, `${e.set}.${e.part}`, `${e.points} of ${e.of}`, Math.round(e.s / 60), e.items.filter((x) => x.said !== x.answer).map((x) => `${x.n}: ${x.said || "nothing"} instead of ${x.answer}`).join("; ")]));
title("Practice exams");
table(["day", "part", "points", "percent"], of("exam").map((e) => [e.day, e.part, `${e.points} of ${e.of}`, `${Math.round((e.points / e.of) * 100)}%`]));

const progress = join(folder, "progress.json");
if (existsSync(progress)) {
  const { state } = JSON.parse(readFileSync(progress, "utf8"));
  const drafts = Object.entries(state.texts).flatMap(([id, x]) => x.versions.map((v, i) => ({ id, n: i + 1, ...v }))).filter((v) => v.correction && new Date(v.at).toISOString().slice(0, 10) >= since).sort((a, b) => a.at - b.at);
  title("Emails");
  table(["day", "task", "version", "task, style, accuracy", "mistakes"], drafts.map((v) => [new Date(v.at).toISOString().slice(0, 10), v.id, v.n, Object.values(v.correction.marks).join(" "), v.correction.corrections.length]));
  title("Mistakes in emails");
  table(["topic", "times", "examples"], bySize(group(drafts.flatMap((v) => v.correction.corrections), (c) => c.topic)).map(([k, l]) => [k, l.length, l.slice(0, 5).map((c) => `${c.original} → ${c.answer}`).join("; ")]));
  const marked = Object.values(state.marked?.words ?? {}).sort((a, b) => a.at - b.at);
  title("Marked words in training since the start");
  table(["marked", "word", "meaning", "card", "seen", "forgotten"], marked.map((w) => { const c = state.cards[w.same ?? w.id]; return [new Date(w.at).toISOString().slice(0, 10), w.lemma ?? w.text, w.meaning?.en, w.same ?? (w.card ? "own" : w.card === null ? "list only" : "waiting"), c?.reps ?? 0, c?.lapses ?? 0]; }));
  title("Words forgotten most since the start");
  table(["card", "forgotten", "seen"], Object.entries(state.cards).filter(([, c]) => c.lapses).sort((a, b) => b[1].lapses - a[1].lapses).slice(0, 30).map(([id, c]) => [id, c.lapses, c.reps]));
}

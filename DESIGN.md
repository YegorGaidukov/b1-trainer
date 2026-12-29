# Design system

How B1 Trainer looks, and the rules for adding to it. The values live in `:root` at the top of [`src/style.css`](src/style.css), the shared parts in [`src/ui/parts.tsx`](src/ui/parts.tsx). `tests/design.test.ts` checks the rules marked ✓, so `npm test` fails when one is broken.

Main device: iPhone 16, opened from the home screen. That is 393 pt wide and about 793 pt high, with 34 pt at the bottom for the home bar. It must not break at 320 px.

## Principles

1. **One card per screen.** The card holds the thing you act on or came to see. Everything else is plain text on the ground, separated by space or a thin line. The only screen with several cards is Today, because there every topic is a choice. A topic that the chosen time leaves no room for today lies below as a low card without minutes. Geschichten lies at the bottom as a low card: it is for fun, has no minutes and is never the next task. Theorie lies above it in the same way: it is there to look something up. On a page of Theorie and in the rules of Grammatik the scheme is the card, so the title above it has none. Slabs that overlap, as for the cases, count as one. Exam practice and reading for fun stay on separate screens.
2. **Colour has a meaning.** There are six strong colours, one for each topic. A topic keeps its colour from Today through all its screens. Three of the six also say der, die and das, but only on a noun with its article, and in the schemes of Theorie on what belongs to one of the three. Never use one as decoration, and never add a seventh.
3. **One big word.** Each screen has one thing in a large size. What stands beside it is small.
4. **Nothing decorative.** No shadows, gradients, tilts, borders around cards, emoji or illustrations. A figure in Theorie is a scheme, not an illustration: every line, shape and highlight in it says something about the rule. The one exception is Mephi: his button beside `Close`, and his panel.

## Colour

The app is always light, also when the iPhone is in dark mode.

| Token | Value | Use |
|---|---|---|
| `--ground` | `#e9e9e7` | Behind everything |
| `--ink` | `#0f0f0f` | Text |
| `--soft` | `#595956` | Second line, translations, hints |
| `--edge` | `#7b7b77` | Outline of outlined buttons and choices |
| `--paper` | `#f8f8f6` | Panels, Meine Wörter, Theorie and Geschichten on Today, the emails in Schreiben, and the filled gap or a marked word on a coloured card |
| `--done` | `#dbdbd8` | Finished topics, with only a check mark beside the name |
| `--black` | `#161616` | Mistakes and alerts |
| `--btn` | `#0f0f0f` | Main button |
| `--key` | `#ffffff` | Keys with letters and signs, on `--done` |
| `--key-side` | `#c2c2be` | Keys that write nothing, such as delete |

The six colours. All text on them is `--on-colour`, also the second line, because nothing softer is readable on the blue.

| Token | Value | Topic |
|---|---|---|
| `--words` | `#fab42a` | Wörter, also Meine Wörter, Geschichten, the starting test and the setup |
| `--tenses` | `#0c76ff` | Zeiten |
| `--grammar` | `#ffb0d6` | Grammatik, also Theorie |
| `--writing` | `#ff5900` | Schreiben |
| `--reading` | `#acc4f9` | Lesen |
| `--exam` | `#86986c` | Prüfung |

| Token | Value | Means |
|---|---|---|
| `--der` | `#0c76ff` | A der word, the blue of Zeiten |
| `--die` | `#ff5900` | A die word, the orange of Schreiben |
| `--das` | `#86986c` | A das word, the green of Prüfung |

- `--topic` is the colour of the screen. `Session` sets it with `data-topic`, so a card, a gap or a field only says `--topic` or the class `topic`. It is the main card, the place to answer and a right answer. Without `data-topic` it is the amber of Wörter.
- On Today a topic keeps its colour when it is the next task. What shows the next task is its size and the arrow. A finished topic turns grey, so the colours left are what is still to do.
- ✓ The colours of der, die and das are three of the six. They cannot be confused with the topic: Zeiten, Schreiben and Prüfung show no articles, and Wörter and Geschichten, which do, are amber.
- A marked word is amber on every screen, because it goes to Wörter.
- Emails lie on `--paper`, not on a strong colour: the one to answer and the learner's own. They are long to read and to write. In Schreiben the orange is for the result and the corrected words.
- A mistake is black, not red, because red is too close to the orange of die. A right answer is the colour of the topic with a check mark, not green, because green is das.
- Show what the colours of der, die and das mean wherever they are used. `Articles` puts the three labels above a noun, each in its colour. After the answer the right label stays and its colour fills the card. A coloured card without the labels looks like a random choice of colour.
- Before an answer, show all three labels or none, never only the right one. It gives the answer away.
- Colour is never the only sign. The article, the words "Right" or "Not yet", or a check mark says the same.
- ✓ Colours are written only in the `:root` block. Everywhere else use a token.
- ✓ Text has a contrast of at least 4.5 to 1 on every surface it is used on.

## Type

Inter Tight, included with the app so that it works offline. 1rem is 18 px.

| Token | Size | Use |
|---|---|---|
| `--small` | 0.92rem | Second lines, translations, small actions |
| `--body` | 1rem | Explanations, rules, buttons |
| `--lead` | 1.15rem | Introductions, German sentences, also those with gaps to type into, stories, the question to Mephi |
| `--title` | 1.5rem | Screen title, answers to choose from or to type, list items |
| `--heading` | 1.95rem | Section headings, sentences with a gap, topics on Today |
| `--big` | up to 2.7rem | The next topic, the word to translate, minutes, the word in the reading panel |
| `--display` | up to 3.65rem | The one big word |

- Weights: 300 for numbers, 400 for text and articles, 500 for headings and names, 600 only for a word inside a sentence.
- Tracking gets tighter as text gets larger: `--near`, `--snug`, `--tight`. Text at `--small` and `--body` has none.
- ✓ Sizes and tracking always come from a token.
- German text has `lang="de"`, so that VoiceOver reads it correctly and long words break in the right place.
- No line starts with a comma, a dash or "…", and none ends between -en and its hyphen, between 17 and Uhr or after Dr. Browsers do not take care of this, least of all beside a gap, because a gap is a box. Put every sentence with gaps through `tied` and every longer text through `whole` (`src/ui/lines.tsx`).
- For a big word use `<FitWord>`. It makes a word smaller only when it would not fit ("Vorstellungsgespräch").

## Space and shape

- Text starts 24 px from the edge (`--side`). A card starts 8 px from the edge (`--gutter`) and has 16 px of padding, so text inside and outside a card lines up.
- Corners: cards 26 px (`--r`), choices in a form 16 px (`--r-field`), highlighted words and keys 8 px (`--r-mark`), the line above the keys 22 px (`--r-line`, the corner of the card minus the gap), buttons fully round. ✓ No other corners in boxes, except where a band turns, see below.
- In a scheme nothing has a sharp corner: lines turn in a curve and have round ends, and boxes are round, also in the small drawings of the list. Where a band turns, it bends as one piece: the outer corner (`--r-turn`, 56 px) is about twice the inner one (`--r`). An inner corner around a field is the corner of the field plus the gap (`--r-bend`), so that the gap stays even.
- What a line is joined to is drawn in the same drawing, not as a border: the two do not come out equally thick on the phone.
- A drawn line touches what it connects and ends there: no gap before a box or a ball, and nothing beyond the last dot.
- Fields of one scheme have the same height, the same gap and the same left edge for their text. An ending that is the same in two cases stands once, in one field over both.
- Stacked cards overlap by one card corner. Cards lower on the screen lie on top.
- Everything you can tap is at least 44 px high. Where that would push lines of text apart, as with a field inside a sentence (`.type-in`), only the tap area is 44 px and the field is as high as the line. The keys of `Keyboard` are as narrow as on every phone, but they touch each other, so no tap falls between two of them.
- What you tap sits at the bottom of the screen, where the thumb is. What you read sits at the top. Short answers are typed there too, with the keyboard of the app, see `Keyboard`. Only a field for the keyboard of the iPhone follows the question, so that it is not covered.
- Keep `env(safe-area-inset-bottom)` free below anything fixed to the bottom.

## Motion

Motion shows where you are going or what has changed, and only that. It never plays on its own and never repeats. The one exception is Mephi, because he is alive: his outline is uneven, moves and turns slowly, and his eyes stay where they are. When he has nothing to do, his eyes wander a little every few seconds. While he thinks they are still.

- A new screen comes in from the right and pushes the old one out to the left. Going back does the opposite. The two lie side by side: neither covers, darkens or tints the other. `Stack` does this for every screen in `App`, so a screen needs nothing of its own.
- The rules of Theorie lie next to each other. Swiping to the left pulls in the next one, swiping to the right goes to the one before, and from the first one to the list. The close button always goes to the list. For other pages like these, name the screen "name/page" in `App` and add them to `beside`.
- Swiping to the right on every other screen does what its close button does. On a page that is zoomed in, the finger only moves the page. So leaving must not lose answers: a round of Wörter or Zeiten, the starting test and an exam part are saved with every answer and go on from there. Grammatik goes on only until the app is closed.
- The reading panel and the panel of Mephi rise from the bottom when they open. Tapping another word fades the new one in.
- In an exercise nothing changes its place. The question stays where it is when the answer comes, and the next question starts in the same place. Give a card the space it needs after the answer from the beginning, with `Swap` or `Gap`.
- What changes in its place fades, with `--fade` (0.28 seconds). New content has the class `appear`, and a `key` so that it is drawn again.
- What moves across the screen uses one curve, `cubic-bezier(0.32, 0.72, 0, 1)`, and at most 0.34 seconds. The one exception is the hint on its way back behind the typing card: `cubic-bezier(0.45, 0, 0.55, 1)`, because with the other curve it seems to jump away.
- With "Reduce motion" on the iPhone, everything changes at once and Mephi stands still. "Mephi moves" in Settings overrides that for him alone.

## Sound

An answer in Wörter, Zeiten and Grammatik makes one short sound, and so does every gap in `Practice`. Both sounds are an electric piano (`src/lib/chime.ts`): two warm chords going up for a right answer, the same low note twice, short and dull, for a mistake. A mistake never buzzes. "I don't know" is silent, because it is honest and not wrong. `useAnswer` plays the sound, so a new exercise that uses it needs nothing. In the exam parts nothing sounds, because nothing says right or wrong before the end. The sound never says something that the screen does not.

## Parts

| Part | Use |
|---|---|
| `Stack` | Shows the screens and moves them, see Motion |
| `Session` | Frame of every screen except Today and the first setup: title, grey second line, Mephi on learning screens, close button. A new learning screen has to be added to `LEARNING` in `parts.tsx`, and to `NO_MARKS` if its German is only forms. `count` is a small number beside a short title |
| `.card` with `topic`, `black`, `der`, `die`, `das` or `plain` | The one card. The class also sets the right text colours inside. `plain` is a word without an article, in the colour of the topic |
| `FitWord` | The one big word |
| `Options` and `Option` | Answers to tap, all in one card in the colour of the topic |
| `AnswerField` | An answer to type, with ä ö ü ß. No box inside the card: the text stands on the colour of the topic, and a long text (`long`) on paper. No field has a box or a line, also not in forms and panels, so an empty field in a form or panel always needs a hint (`placeholder`). `AnswerField` shows a still cursor instead, because the question above it already says what to write. It takes the focus as soon as it appears, so typing needs no tap. On a phone a long text is typed with the `Keyboard`, which covers the button of the screen until "Done", and the cursor always stays in sight |
| `TypeIt` | A short answer to type, with "I don't know" and "Check". Use it for every new exercise with typing. On a phone it is one card at the bottom: the line with the cursor, directly below it the `Keyboard`, then the two buttons, so nothing is ever covered. On a computer it is an `AnswerField`. `signs` is for answers from emails. `phone` is for the rare answer with a character the `Keyboard` does not have. `two` gives a form of two words a field for each, as wide as 2 to 3, because the helping verb is short. A space goes on to the second field, and "Check" waits for both. Use it only where the answer always has two parts, as in the Perfekt, the Plusquamperfekt and the Futur. Elsewhere a second field would give away how many words are missing. `translation` is for an answer in Russian or English: the `Keyboard` then has both, and a computer shows no ä ö ü ß |
| `Keyboard` | The keyboard of the app, for everything typed while learning on a phone. White keys on grey, the same on every screen: it is a tool, so it does not take the colour of the topic. Only the line with the answer has that colour, like the gap it belongs to. German order (QWERTZ), with ä ö ü ß in a row of their own on top. The letters are regular, not medium, because each stands alone at a large size. A pressed key is black. `signs` adds digits and signs, `line` a key for a new line, `russian` the Russian letters, for questions to Mephi and for translating a word. It is there because the keyboard of the iPhone covers the answer, adds a black bar that a website cannot remove, and suggests English words. In `Practice`, in an email and in Mephi's panel it comes with a tap on the text. Settings and other forms keep the keyboard of the iPhone, because keys are pasted and dates are picked there |
| `.pick` inside `.options` | A longer list to choose from, as in Lesen: letter, text, and "for 12" where the answer is already used. The chosen one is black. It can be changed until the end, so nothing says right or wrong before |
| `.numbers` in `.foot.steps` | All items of an exam part, to go back and forth. Grey is answered, black is the one on the screen |
| `.slot` | A numbered gap in a text, as in Sprachbausteine: a button in the line. In the topic colour while empty, grey with a word in it, black while its words are offered. Give it `data-word`, so that the text is read with the word and not with the number |
| `.dock` | Choices that stay at the bottom while the text scrolls, with the button of the screen below them. `.bank` inside sets many short words side by side, and a used one is crossed out |
| `.claims` | Sentences to mark as richtig or falsch, as in Hören. The number is a `.slot`: in the topic colour while open, grey when answered, black while its recording plays |
| `.playing` in `.dock` | What the recordings are doing now, with the seconds left in a pause. It keeps its height, so nothing moves while they run. The pauses are silent recordings, see `src/lib/listening.ts`: the iPhone lets a row of recordings play on after one tap, but not a timer that starts the next one |
| `pinned` of `Session` | What must stay in sight while the rest scrolls, such as the situation above the adverts |
| `Outcome` | Result of an answer: the colour of the topic when right, black with the right answer when not |
| `.word-card`, with `.tuck` after it | A word, before and after the answer. Before, it has no colour. After a mistake a black card comes out from under it, and the word keeps the colour of its gender |
| `Articles` | der, die and das in their colours, above every noun that has a card |
| `ArticleRule` | Under the plural, why a noun has its article, for example "The ending -ung is always die." Rules and their exceptions are in `src/lib/article.ts`. Without a good rule it shows nothing |
| `.persons` | All persons of a tense in Zeiten, under the answer and when a form is new. The one that is asked is heavier |
| `.nudge` | One line under a field for an answer that cannot count yet, such as one word for two gaps. Its space is always there |
| `hint` of `TypeIt` | A square button with a puzzle piece beside the line, always in the colour of the topic. It slides a `--paper` card out from behind the typing card, and back. Nothing else moves. On a computer the card comes out below. Only for typing a German word from its meaning or into its sentence, in Russian. Everywhere else the line has its full width |
| `HookCard` | The same hook under the answer. It comes out from under the word, or from under the black card after a mistake, and is only as high as its text. The Russian word that leads to the German one is marked in amber. The note about its origin stands only here, because it shows the German word. After a mistake a pencil turns the hook into a text field in the same place. An own hook has at most 70 characters: two lines at `--body`, so that as a hint it covers nothing of the question on the iPhone 16 |
| `Practice` | After a mistake in Zeiten, and in Wörter after a wrong typed answer, for learners with an API key: ten sentences of Claude below the black card, each with the same form to type. A noun is typed with its article, in half of the sentences in the plural, which stands above them. A gap has the colour of the topic, black after a mistake until the right form stands in it. It has to be right letter for letter, with its capitals, because the form is shown, and the line gets a check mark. On a phone the answer also stands in the line above the keys, with a field for each gap of the sentence, as wide as its gap and in the same colour. The lines appear as they are written. What stands below them waits until they are all there. It counts for nothing, so "Skip the rest" is always there. Without a key, or when it fails, the screen goes on as usual |
| `Gap`, `Gaps` | A sentence with one gap or several that the answers fade into |
| `SlipText` | What exactly was wrong with a verb, such as the right verb in the wrong person. It stands before the rule. Where the app cannot tell, it says nothing |
| `Swap` | Two contents in one place, with space for both |
| `useAnswer` | What was typed or chosen, and whether it was right. Empty again for every new exercise |
| `Button` | Main action, one per screen. `forward` adds the arrow and is for moving on. `quiet` is the second choice. Like `Option`, it ignores a tap in its first 0.35 seconds, so a double tap never answers the next question. `focused` lets Enter go on where there is a real keyboard |
| `Finish` | Ends a part of the exam. While something is open it is quiet and asks once more, because the end shows every answer |
| `.foot` | Bar at the bottom with the main button |
| `Touch` | Holding a German word for 0.38 seconds marks it, holding it again removes the mark, dragging on takes more words. It works on everything with `lang="de"` on a learning screen, so a new text needs nothing. What must not be marked is listed in `NOT_HERE`; for the learner's own text use the class `own`. Text on learning screens cannot be selected, except in fields |
| `--mark` | Colour under a marked word: amber on the ground, paper on coloured cards, dark amber on a black answer |
| `MephiButton` | Mephi beside `Close`, 40 px without a background. Round while he waits. A tap gives him his own shape, and the second line (or the title where there is none) says "Tap what is unclear". The next tap on a word asks him and does nothing else |
| `Sidekick` | The panel of Mephi with the explanation, More examples, Simpler and a field for questions. Before an exercise is answered it only gives hints, so mark an open exercise with `Options` or `AnswerField` |
| `Mascot` | Mephi himself, only in his button and his panel. Black, no strong colour; his eyes are holes and show the surface. His shape and movement are in `src/lib/mephi.ts`. He glances up, and down once there is an answer to read. The interface says Mephi («Мефи», never declined) for the helper, and Claude wherever it is about the key, the costs, the emails, the meanings of marked words or where text is sent |
| `.link` | Small action in plain text, such as Listen or Report a mistake |
| `.usage-bar` | In Settings, what Claude cost this month. Black for emails, grey for questions and practice sentences, no strong colour |
| `Figure` | The scheme of a rule, in Theorie with its sentence and examples, above the rules in Grammatik without them (`alone`). German stands large, what it means stands small beside or below it. The kinds are in `src/content/theory.ts`: persons, times, helpers, dots, way, columns, jobs, nouns, cases, where, spots, area and prepositions. Look whether one of them fits before drawing a new one. A drawn line is 1.5 px |
| `.switch` | Two to four views of the same scheme, such as der, die, das and ein, kein, mein. It lies directly above the scheme, and only what differs changes |
| `.hl` | What to look at: an ending, two dots or a word. Paper on a card, otherwise in the colour of the topic, or of der, die or das. If everything is highlighted, nothing is. The field never covers the letter beside it |
| `.folds` | What is good to know besides the rule, closed at first, at most three. The title names the case («Куда или где», «Легко ошибиться») |
| `Small` | Every scheme in 60 by 32, for the list of all rules. Each one is exactly as wide as the others, so that they stand in one column that ends with the lines between the groups. A line between circles is as grey as the circles |
| `Minutes` | How long something takes, as a thin number |
| `Arrow`, `Check`, `Close` | The icons, with a 1.5 line. The signs on the keys of `Keyboard` have a line as thick as its letters and round corners instead. Draw new ones the same way in a 24 by 24 box |
| `public/icon.svg` | The app icon: the first four cards of Today, in their order and colours ✓. After a change, make `icon-180.png`, `icon-192.png` and `icon-512.png` from it again |

## Words in the interface

- Topics are named in German (Wörter, Zeiten, Grammatik, Schreiben, Lesen, Prüfung, Theorie, Geschichten). They are the same in both languages. Instructions and buttons are in simple English or in Russian, as chosen in Settings.
- No text is written in a screen. It goes into `src/text/en.ts` and `src/text/ru.ts`, and the screen asks for it with `t()` while it draws. Russian says «ты» and sounds like a friend who explains something, not like a form or a textbook. For the learner it uses masculine forms («ты написал»), never «записан(а)».
- In Theorie the Russian is not a translation of the English. The parallel shows in the second lines of the scheme («который», «бы», an empty place in «я _ дома»). The sentence below says only the rule. It never compares the languages: no «По-русски…, по-немецки…», no «как в русском», no «Где мешает русский», and in English no "English does this, German does that". The German is the same for both.
- Russian is often longer. Check a new screen in both languages.
- Say nothing that the screen already shows. A word to translate has no "Type it in German" above it, and two gaps are not called two gaps.
- A button says what happens: "Start 20 exercises", "Check", "Next word".
- After a mistake: "Not yet", then what was written, the right answer and one sentence why. No "Wrong", no exclamation marks.

## Adding a screen

1. Start with `Session` and decide what the one card is. If nothing needs to stand out, use no card, as in Settings.
2. Give the one card the class `topic`. If the screen belongs to a topic other than Wörter, add it to `TOPIC` in `parts.tsx`.
3. Use existing parts and tokens. If a value is missing, first try the nearest one. If you do need a new one, add it to `:root` and to this file.
4. Look at it at 393 by 793, with the longest German word, and at 320 px.
5. Run `npm test`.

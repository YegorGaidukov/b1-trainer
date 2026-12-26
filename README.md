# B1 Trainer

A small home-screen app for the telc Deutsch B1 exam: words, grammar and corrected emails, a little every day.

It is a static website. Progress stays on the device in IndexedDB, unless the learner connects a private GitHub repository in Settings (see below). Emails are corrected by the Claude API with a key each user enters in Settings. With the same key Claude explains any word the learner asks Mephi about, answers questions about it and writes more examples (`src/lib/sidekick.ts`), and it writes sentences to practise a verb form that was wrong. Mephi gets the word and the text around it, and the conversation is gone when the panel closes. Words the learner marks by holding them are kept in "Meine Wörter" (`src/lib/marks.ts`). Claude looks up their meaning in that sentence (`src/lib/dictionary.ts`), and from the next day they are part of the word training. The key is stored only on that device and is never part of a saved copy.

```
npm install
npm run dev      # local development
npm test         # logic and content checks
npm run build    # writes dist/
```

Words are in `src/content/words.txt`, a second sentence for every verb in `verbs.txt`, grammar in `src/content/grammar.txt`, email tasks in `src/content/writing.ts`. Reading exercises are in `src/content/reading/`, one file for each set, in the format of telc Deutsch B1: headings for 5 short texts, 5 sentences about a long text, adverts for 10 situations, one to three of them without a match. `src/lib/reading.ts` has the points and times, and `tests/reading.test.ts` checks the format. Sprachbausteine are in `src/content/gaps/`, also one file for each set: a letter with three choices for each of 10 gaps, and a reply to an advert with 15 words for 10 gaps. The first word in a gap is the right one, the app sorts the choices. `tests/gaps.test.ts` checks the format, but not whether a second word would fit too: let someone solve a new set without the answers. Hören is in `src/content/listening/`: five people on one question, a conversation, five announcements, all right or not. The recordings in `public/audio/` are made from these texts by a speech model on the computer (VoxCPM2, Apache 2.0) with voices that belong to no real person. `audio.json` lists them. Their names contain a hash of the text, so after changing a text its recording has to be made again, and `tests/listening.test.ts` fails until then. The app loads the recordings of a set when it is opened and keeps them for offline use. Stories are in `src/content/stories/`: public-domain texts from German Wikisource with a meaning for every word and a translation of every sentence. The format is explained in `parse.ts`.

New words are three verbs to one other word. A verb has two cards: what it means (`w:`), and how it is used (`v:`), which asks for a sentence, the Perfekt and an irregular Präteritum. A noun is typed with its article the day after its first question, however easy that was, because choosing a meaning says nothing about the article. A round that is left halfway goes on later that day, with the words that were missed (`src/lib/round.ts`). The number of new words for today is a suggestion: after it there is always another round (`moreWords` in `src/lib/plan.ts`). Many of the verbs were chosen with the German list of [FrequencyWords](https://github.com/hermitdave/FrequencyWords) (OpenSubtitles, CC BY-SA 4.0). The sentences are our own.

Zeiten is a short daily drill of verb forms: one verb, one tense, one person at a time. The verbs are in `src/content/forms.txt`, with only what is irregular about them; `src/lib/forms.ts` makes the other forms and decides what is asked. Each verb and tense has its own card (`f:gehen:past`) and comes back like a word does. A new form is first shown in its sentence with all persons, and asked one card later. A person who was missed is asked again the next day, and the next person has a turn only after a right answer (`turns`). After a mistake, Claude writes ten sentences in which the same form has to be typed (`src/lib/examples.ts`). It gets only the verb, the tense, the person and the form. This is practice and does not count for the plan, and without a key it is left out.

Theorie has one page for each rule, to look something up (`src/content/theory.ts`): a scheme, one sentence and up to three parts to unfold. The German and the scheme are the same for everyone. The explanations are written separately: the Russian ones use what a Russian speaker already knows, the English ones are simpler. `src/ui/Figure.tsx` draws the schemes. They also stand above the rules of their topic in Grammatik.

The time per day in Settings changes how many words come and what else is planned (`dayPlan` in `src/lib/plan.ts`): with 90 minutes everything once, with 120 two parts each of Lesen and Prüfung, and with 60 Schreiben takes turns with Lesen and Prüfung.

A round of Grammatik has 20 exercises. When other topics have been practised before, 6 of the 20 come from those, but only the topic itself decides whether it is done. Each topic has 30 exercises, so a repeated topic also brings new sentences. After a mistake with a verb, `src/lib/slips.ts` finds out whether only the person or only the order was wrong, and the app says so before it explains the rule.

A learner can have their data looked at. With a repository and a token in Settings, the app keeps a log of every answer, word looked up or marked, question to Mephi and result of a practice exam (`src/lib/journal.ts`) and uploads it with the progress, emails included, to that repository (`src/lib/upload.ts`). It refuses a repository that is not private. The token stays on the device, and without one nothing is recorded or sent. `node scripts/review.mjs <folder>` sums up the data. This repository is public: never put learning data into it.

The app speaks English and Russian. Every content file has its Russian next to it (`words.ru.txt`, `verbs.ru.txt`, `forms.ru.txt`, `grammar.ru.txt`, `stories/*.ru.txt`), and the texts of the interface are in `src/text/`. If you add or change content, change the Russian too: `npm test` fails when something is missing.

How the app looks and why is in [DESIGN.md](DESIGN.md). Read it before changing or adding a screen.

Tasks are original and written in the style of the exam. This project is not connected to telc.

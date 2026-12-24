# B1 Trainer

A small home-screen app for the telc Deutsch B1 exam: words, grammar and corrected emails, a little every day.

It is a static website. Progress stays on the device in IndexedDB. Emails are corrected by the Claude API with a key each user enters in Settings. With the same key Claude explains any text selected on a learning screen, answers questions about it and writes more examples (`src/lib/sidekick.ts`). It gets the selection and the text around it, and the conversation is gone when the panel closes. The key is stored only on that device and is never part of a saved copy.

```
npm install
npm run dev      # local development
npm test         # logic and content checks
npm run build    # writes dist/
```

Words are in `src/content/words.txt`, a second sentence for every verb in `verbs.txt`, grammar in `src/content/grammar.txt`, email tasks in `src/content/writing.ts`. Stories are in `src/content/stories/`: public-domain texts from German Wikisource with a meaning for every word and a translation of every sentence. The format is explained in `parse.ts`.

New words are three verbs to one other word. A verb has two cards: what it means (`w:`), and how it is used (`v:`), which asks for a sentence, the Perfekt and an irregular Präteritum. The number of new words for today is a suggestion: after it there is always another round (`moreWords` in `src/lib/plan.ts`). Many of the verbs were chosen with the German list of [FrequencyWords](https://github.com/hermitdave/FrequencyWords) (OpenSubtitles, CC BY-SA 4.0). The sentences are our own.

Zeiten is a short daily drill of verb forms: one verb, one tense, one person at a time. The verbs are in `src/content/forms.txt`, with only what is irregular about them; `src/lib/forms.ts` makes the other forms and decides what is asked. Each verb and tense has its own card (`f:gehen:past`) and comes back like a word does.

The app speaks English and Russian. Every content file has its Russian next to it (`words.ru.txt`, `verbs.ru.txt`, `forms.ru.txt`, `grammar.ru.txt`, `stories/*.ru.txt`), and the texts of the interface are in `src/text/`. If you add or change content, change the Russian too: `npm test` fails when something is missing.

How the app looks and why is in [DESIGN.md](DESIGN.md). Read it before changing or adding a screen.

Tasks are original and written in the style of the exam. This project is not connected to telc.

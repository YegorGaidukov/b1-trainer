# B1 Trainer

A small home-screen app for the telc Deutsch B1 exam: words, grammar and corrected emails, a little every day.

It is a static website. Progress stays on the device in IndexedDB. Emails are corrected by the Claude API with a key each user enters in Settings. With the same key Claude explains any text selected on a learning screen, answers questions about it and writes more examples (`src/lib/sidekick.ts`). It gets the selection and the text around it, and the conversation is gone when the panel closes. The key is stored only on that device and is never part of a saved copy.

```
npm install
npm run dev      # local development
npm test         # logic and content checks
npm run build    # writes dist/
```

Words are in `src/content/words.txt`, grammar in `src/content/grammar.txt`, email tasks in `src/content/writing.ts`. Stories are in `src/content/stories/`: public-domain texts from German Wikisource with a meaning for every word and a translation of every sentence. The format is explained in `parse.ts`.

The app speaks English and Russian. Every content file has its Russian next to it (`words.ru.txt`, `grammar.ru.txt`, `stories/*.ru.txt`), and the texts of the interface are in `src/text/`. If you add or change content, change the Russian too: `npm test` fails when something is missing.

How the app looks and why is in [DESIGN.md](DESIGN.md). Read it before changing or adding a screen.

Tasks are original and written in the style of the exam. This project is not connected to telc.

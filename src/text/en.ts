const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const note = { article: "Look at the article.", capital: "Right. Mind the capital letter.", umlaut: "Right. Mind the ä, ö, ü or ß.", close: "Almost. Compare the spelling.", whole: "Right, but a part is missing." };

/** Every text of the interface. German headings stay in the screens, because they are the same in every language. */
export const en = {
  date: { weekday: "long", day: "numeric", month: "long" } as Intl.DateTimeFormatOptions,
  /** Remarks inside a dictionary form in the stories, such as "die Leute (plural)". */
  lemma: (s: string) => s,

  keys: { shift: "Capital letter", back: "Delete", space: "Space", signs: "Numbers and signs", letters: "Letters", line: "New line", german: "German letters", russian: "Russian letters", done: "Done" },
  right: "Right", notYet: "Not yet", youWrote: "You wrote:", dontKnow: "I don’t know", check: "Check", next: "Next",
  gap: "gap", answerInGerman: "Your answer in German", answerTranslated: "Your answer in English or Russian", whatMeans: "What does it mean?",
  settings: "Settings", close: "Close", listen: "Listen", stop: "Stop", noSound: "The phone did not start speaking. Try again, or choose another German voice, see Settings.", min: "min", backToToday: "Back to today", doneToday: "Done for today",
  of: (at: number, total: number) => `${at} of ${total}`,
  report: "Report a mistake", reported: "Noted. It is in Settings.",
  examDate: "Exam date", pickDate: "Choose a date", place: "Where", placeHint: "City or school", registerBy: "Last day to register", timePerDay: "Time per day", language: "Language",

  app: {
    broken: "Your progress could not be opened", brokenMore: "Nothing is lost. Close the app completely and open it again. If this keeps happening, restart your iPhone.",
    saveFailed: "Your last change could not be saved. Check that your iPhone has free storage.",
  },

  setup: {
    intro: "Words, grammar and writing for the B1 exam, a little every day. Tell the app about your exam and it plans the rest.",
    noDate: "No date yet? Leave it empty and add it later in Settings.", start: "Start",
  },

  today: {
    title: "Today",
    words: (n: number) => plural(n, "question"), fresh: (n: number) => `${n} new`, wordsLeft: (n: number) => `${plural(n, "question")} left`, formsLeft: (n: number) => `${plural(n, "verb form")} left`, later: "Next time",
    needKey: "Corrections need your API key. Add it in Settings.", forms: (n: number) => plural(n, "verb form"), formsMore: "ich, du, er in every tense",
    doneNow: "Done for now",
    countdown: (left: number | null) => left === null ? "No exam date yet" : left > 1 ? `${left} days until the exam` : left === 1 ? "The exam is tomorrow" : left === 0 ? "The exam is today. Viel Erfolg!" : "The exam is over",
    inARow: (n: number) => `${n} days in a row`,
    register: (date: string, left: number) => `Register for the exam by ${date}. ${left === 0 ? "That is today." : `${plural(left, "day")} left.`}`,
    registerOver: (date: string) => `The last day to register was ${date}. Ask the exam centre if a place is still free.`,
    registered: "I have registered",
    placement: "The starting test takes 15 minutes and puts your weakest topics first.", takePlacement: "Take the starting test",
    placementLeft: (n: number) => `Your starting test is not finished. ${plural(n, "question")} left.`, goOnPlacement: "Continue the test",
    backup: "Your progress is only on this iPhone. Save a copy.", saveCopy: "Save a copy",
    allDone: "Done for today. Bis morgen!", notSent: "Your learning data has not been uploaded for three days.",
  },

  words: {
    title: "Words", note: { ...note, capital: "Right. Nouns start with a capital letter." },
    end: (right: number, total: number) => `${right} of ${total} right the first time. The others come back tomorrow.`,
    none: "You have seen every word today. They come back tomorrow.", more: "Keep going",
    easy: "Too easy", fits: "Mine fits too", next: "Next word", plural: "Plural:",
    fromText: "From your text", fromTextAsk: "You got this wrong in an email. What belongs in the gap?",
    hint: "Hint", hinted: "Right, with a hint", addHook: "Add a hint", editHook: "Change the hint", ownHook: "Your hint", cancel: "Cancel", saveHook: "Save",
  },

  /** What was wrong with a verb. German stands between stars. */
  slip: {
    person: (said: string, saidFor: string, want: string, wantFor: string) => `The right verb, but the wrong person: *${said}* goes with *${saidFor}*, and *${want}* with *${wantFor}*.`,
    look: (said: string, saidFor: string, wantFor: string) => `Look at the person too: *${said}* goes with *${saidFor}*. Here you need the form for *${wantFor}*.`,
    order: "The right words, but in the wrong order.",
  },

  tenses: {
    title: "Verb forms", isNew: "New. Read it now, and you will be asked for it soon.",
    half: "There are two gaps, so type both words.",
    end: (right: number, total: number) => `${right} of ${total} right the first time. The others come back tomorrow.`,
    none: "You have practised every form today. They come back tomorrow.",
    practice: (n: number) => `Type it ${plural(n, "time")}`, writing: "Mephi is writing sentences for you.", skip: "Skip the rest",
    typeAgain: (form: string) => `Not yet. Type ${form}.`, gapOf: (n: number) => `Gap in sentence ${n}`,
    /** When each tense is used and how it is made. Shown after every answer. */
    about: {
      present: "For now, for habits, and with a time word also for the future. Many verbs change their vowel with du and er.",
      perfect: "The past when you talk or write to friends: haben or sein, and the participle.",
      past: "The past in stories and news. With sein, haben and modal verbs also when you talk. ich and er are the same.",
      before: "For what happened before something else in the past, often with nachdem: hatte or war, and the participle.",
      future: "For promises, forecasts and guesses: werden and the infinitive. For plans the Präsens is usually enough.",
    },
  },

  grammar: {
    title: "Grammar", note,
    other: "Choose another topic", mastery: (n: number, total: number) => `${n} of ${total} right`,
    goOn: (n: number) => `Continue with exercise ${n}`, start: "Start 20 exercises",
    end: (score: number, total: number, passed: boolean) => `${score} of ${total} right. ${passed ? "Next time you get a new topic." : "This topic comes back next time, with new sentences and the ones you missed."}`,
    rules: "See the rules again", older: "Revision", missing: "The missing word",
  },

  placement: {
    title: "Starting test",
    intro: "16 grammar questions and 30 words, about 15 minutes. The app then starts with the topics you need most and asks words you already know less often.",
    honest: "Guessing hides what you need to learn, so say when you don’t know.",
    skip: "Skip it", start: "Start the test",
    result: (words: number, grammar: number) => `You knew ${words} of 30 words and got ${grammar} of 16 grammar questions right.`,
    startWith: "You start with:", go: "Go to today",
  },

  reading: {
    title: "Reading",
    parts: { 1: "Headings for short texts", 2: "Questions about a long text", 3: "Adverts for situations" },
    tasks: {
      1: "Find the right heading for five short texts. There are ten headings. Each fits only once, and five are left over.",
      2: "Read one long text and complete five sentences with a, b or c. The sentences are not always in the order of the text.",
      3: "Find the right advert for ten situations. There are twelve adverts, and each fits only once. If none fits, the answer is x.",
    },
    where: (set: string, part: number) => `Set ${set}, part ${part} of 3`,
    worth: (each: string) => `25 points, ${each} for each right answer`,
    startPart: (min: number) => `Start, about ${min} minutes`, goOnPart: "Continue", all: "All exercises", set: (n: string) => `Set ${n}`,
    open: "Not done yet", startedPart: "Started", points: (p: string) => `${p} of 25 points`,
    time: (used: number, min: number) => `${used} of ${min} min`, marked: (n: number) => `${n} marked`, asked: (n: number) => `You asked Mephi ${n === 1 ? "once" : `${n} times`}.`,
    hold: "Hold a word you don’t know to mark it. You get its meaning after you finish.",
    item: { 1: "Text", 2: "Sentence", 3: "Situation" }, answered: "answered", usedFor: (n: number) => `for ${n}`, noAd: "No advert fits",
    next: { 1: "Next text", 3: "Next situation" }, finish: (open: number) => open ? `Finish, ${open} still open` : "Finish", finishAnyway: "Finish anyway", answerOpen: (n: number) => `Answer ${n} more`,
    result: (right: number, total: number, min: number) => `${right} of ${total} right in ${plural(min, "minute")}.`,
    goal: "In the exam you need 60 percent of all written points. For this part that would be 15 of 25.",
    yours: "Your answer:", nothing: "none", correct: "Right answer:", readAgain: "Read the text again", again: "Do it again", back: "Back to reading",
    howExam: "Reading in the exam",
    rules: ["Three parts with 25 points each. Together that is a quarter of all points.", "You have 90 minutes for reading and the part Sprachbausteine together, and you divide the time yourself.",
      "A wrong answer costs nothing, so always mark one.", "In part 1 the right heading sums up the whole text. The wrong ones have the same topic but say something else.", "In part 3 compare every detail: day, time, age and place. One that does not fit is enough to rule an advert out.", "The exam does not say how often the answer is x. It can be once or several times."],
    own: "The texts were written with AI for this app, in the format of telc Deutsch B1. For the real thing, also do the practice test under Prüfung.",
  },

  stories: {
    title: "Stories", how: "To enjoy, not to test. Tap any word to see what it means there. Hold it to learn it later. Everything works offline.",
    level: "Level", started: "Started, level", read: "Read, level",
    failed: "This story is not on your phone yet. Connect to the internet and open it again.", done: "I have read it",
    source: (author: string, years: string, published: number) => `Text by ${author} (${years}), first published ${published}, from`, wikisource: "German Wikisource",
    rights: "in the public domain. The spelling follows today’s rules. Meanings and translations were written with AI for this app.",
    meaning: "Meaning", plural: "Plural:", hide: "Hide translation", translate: "Translate sentence",
  },

  theory: { title: "Theory", all: "All rules" },

  /** Words the learner marked. */
  mine: {
    title: "My words", count: (n: number) => plural(n, "word"), none: "Hold a German word in any text to mark it. It is then listed here and comes up in your word training the next day.",
    mark: "Mark word", isMarked: "Marked", marked: (w: string) => `Marked: ${w}`, unmarked: (w: string) => `No longer marked: ${w}`,
    afterFinish: "Meaning comes after you finish this exercise.", waiting: "No meaning yet.", listOnly: "Only in this list. It does not work as a question on its own.",
    busy: "Claude is looking up your words.", offline: "Some words are still waiting for Claude.", again: "Look them up now",
    noKey: "Claude looks up your words and needs your API key. Add it in Settings.", failed: "Not every word could be looked up. Try again.",
    remove: "Remove", keep: "Keep it", sure: "Remove this word and its training?",
    where: { part: (topic: string, set: string, part: string) => `${topic}, set ${set}, Teil ${part}`, grammar: "Grammatik", writing: "Schreiben", words: "Wörter", other: "From the app" },
  },

  ask: {
    open: "Ask Mephi", tap: "Tap what is unclear",
    more: "More examples", simpler: "Simpler", question: "Ask something else", send: "Send the question",
    thinking: "One moment.", again: "Try again",
    noKey: "Mephi runs on Claude and needs your API key. Add it in Settings.", toSettings: "Open Settings",
    refused: "Mephi would not answer this. Try another question.", failed: "The answer did not arrive complete. Try again.",
  },

  /** Sprachbausteine, the grammar and vocabulary part of the exam. */
  gaps: {
    parts: { s1: "Grammar in a letter", s2: "Words for a reply" },
    tasks: {
      s1: "Fill ten gaps in a letter to a friend. For each gap you choose a, b or c.",
      s2: "Fill ten gaps in a reply to an advert. There are fifteen words. Each fits only once, and five are left over.",
    },
    where: (set: string, part: "s1" | "s2") => `Set ${set}, part ${part === "s1" ? 1 : 2} of 2`,
    worth: (each: string) => `15 points, ${each} for each right answer`, points: (p: string) => `${p} of 15 points`,
    goal: "In the exam you need 60 percent of all written points. For this part that would be 9 of 15.",
    gap: "Gap", whole: "Read the whole text", back: "Back to exam practice",
    howExam: "Sprachbausteine in the exam",
    rules: ["Two parts with 15 points each. Together that is a tenth of all points.", "You have 90 minutes for this and Lesen together. About 10 minutes for each part leaves enough time for the long texts.",
      "A wrong answer costs nothing, so fill every gap.", "In part 1 look at the words beside the gap first: the preposition, the article, and where the verb stands.", "In part 2 start with the gaps you are sure of. Every word you use makes the list shorter."],
    own: "The texts were written with AI for this app, in the format of telc Deutsch B1.",
  },

  heard: {
    parts: { h1: "Five people, one question", h2: "A conversation", h3: "Five announcements" },
    tasks: {
      h1: "Five people answer the same question. You hear each of them once and mark one sentence as right or not.",
      h2: "You hear one conversation twice and mark ten sentences as right or not.",
      h3: "You hear five announcements, each twice, and mark one sentence for each as right or not.",
    },
    where: (set: string, part: string) => `Set ${set}, part ${part[1]} of 3`,
    item: "Sentence", whole: "The whole conversation", place: "Listen to this part",
    before: { h1: "First you have 30 seconds to read the sentences.", h2: "First you have one minute to read the sentences.", h3: "First you have a few seconds to read the sentences." },
    loading: "Loading the recordings", failed: "The recordings did not load. The first time they need the internet.", retry: "Try again",
    start: "Start listening", pause: "Pause", goOn: "Continue", seconds: "s",
    now: { read: "Read the sentences", mark: "Mark your answers", pause: "Once more in a moment" }, over: "That was the last recording",
    time: { 1: "First time", 2: "Second time" }, number: (n: number, time?: 1 | 2) => `Number ${n}${time ? `, ${time === 1 ? "first" : "second"} time` : ""}`,
    howExam: "Hören in the exam",
    rules: ["Three parts with 25 points each. Together that is a quarter of all points.", "It takes about 30 minutes, and nobody can stop the recording.", "In part 1 you hear everything once, in parts 2 and 3 twice.",
      "Use the pauses to read the next sentences. Then you know what to listen for.", "The sentence says it in other words than the recording. The same word in both is often a trap.", "A wrong answer costs nothing, so always mark one."],
    own: "The texts were written with AI for this app, in the format of telc Deutsch B1, and the voices are made by a computer. For real voices, also use the links below.",
  },
  exam: {
    title: "Exam practice",
    listening: "More listening", listeningHow: "Here you hear real people. Do 20 minutes with one of these and tick it off.",
    links: {
      telc: { href: "https://www.telc.net/sprachpruefungen/deutsch/zertifikat-deutsch-telc-deutsch-b1/", name: "telc practice test", text: "The official free test with audio files. Do one part at a time, and keep the listening part for a quiet moment." },
      nico: { href: "https://learngerman.dw.com/en/learn-german/s-9528", name: "Nicos Weg", text: "Free video course by Deutsche Welle. Choose level B1. One lesson is about 15 minutes." },
      vhs: { href: "https://www.vhs-lernportal.de/", name: "vhs-Lernportal", text: "Free B1 German course by the adult education centres, with reading and listening. You need a free account there." },
    },
    how: "How the exam works",
    rules: ["Reading and grammar: 90 minutes, 105 points.", "Listening: about 30 minutes, 75 points.", "Writing one email: 30 minutes, 45 points.", "Speaking with a partner: about 15 minutes after 20 minutes to prepare, 75 points.",
      "To pass you need 60 percent in the written part (135 of 225) and 60 percent in the speaking part (45 of 75)."],
    done: "I practised today",
    result: "Your points", resultHow: "Did a part of a practice test? Note your points, so that Claude can see how you improve.",
    part: "Part", points: "Points", of: "Out of", save: "Save the points", saved: "Saved.",
  },

  writing: {
    title: "Writing", how: "Write about 100 to 150 words without a dictionary. Use invented names and addresses, because your text is sent to Claude to be corrected.",
    other: "Choose another task", written: "Written", friend: "To a friend", formal: "Formal",
    noTimer: "No timer", start: "Start, 30 min",
    newWords: "Try to use these new words", used: "used",
    again: "Write it again", words: (n: number) => `${n} words`, left: (n: number) => `${n} min left`, timeUp: "Time is up. Finish your sentence.",
    change: "What to change", message: "Read the message again", yourEmail: "Your email in German", send: "Send for correction",
    noMistakes: "No mistakes found.",
    mark: { A: "very good", B: "good", C: "needs work", D: "no points" },
    offTask: "The text does not answer the task, so in the exam it would get no points.",
    pass: "In the exam this would reach the 60 percent line of 27 points.", fail: "In the exam this would stay under the 60 percent line of 27 points.",
    task: "Task", style: "Style and links", accuracy: "Accuracy", missing: "Missing points", first: "Work on this first",
    reading: "Claude is reading your text.", ready: "Your correction is ready.", readingMore: "Claude is reading your text. This takes up to a minute. You can leave this screen.",
    copied: "Copied. Paste it into a new chat in the Claude app.", copyFailed: "Copying did not work on this phone.",
    second: "Second version", correction: "Your correction",
    compare: (p1: number, m1: number, p2: number, m2: number) => `First version: ${p1} points, ${plural(m1, "mistake")}. Now: ${p2} points, ${plural(m2, "mistake")}.`,
    mistakes: "Mistakes", comeBack: "These come back as gaps in your word practice.",
    notYet: "Not corrected yet", waiting: "Your text is saved. It will be corrected when you are online.", saved: "Your text is saved.",
    correctNow: "Correct it now", noKey: "No API key yet? Copy your text with the task and paste it into the Claude app.", copy: "Copy for the Claude app",
    yourText: "Your text", clean: "Your text without mistakes", model: "One good answer", modelLater: "You see a good answer after your second version.", repeat: "Do it again",
    forClaudeApp: "Please mark this practice email for the exam telc Deutsch B1. I am between A2 and B1. Tell me: which of the four points are covered, a mark from A to D for task, communication and accuracy, and a list of my real mistakes with the corrected sentence and a short reason in simple English. Do not list things that are correct, and do not write a new email for me.",
  },

  /** What can go wrong with a correction. `check` is shown when only the key was tested and there is no text. */
  problem: {
    key: "Claude did not accept the API key. Check it in Settings.",
    permission: "This API key is not allowed to use this Claude model. Check its workspace in the Claude Console.",
    limit: ["Too many requests or the spending limit is reached.", "Your text is saved.", "Try again later."],
    credit: ["There is no API credit left.", "Your text is saved.", "Add credit or wait for next month’s."],
    connection: ["No connection to Claude.", "Your text is saved and will be corrected when you are online.", ""],
    busy: ["Claude is busy right now.", "Your text is saved.", "Try again in a few minutes."],
    incomplete: ["The correction did not arrive complete.", "Your text is saved.", "Try again."],
    noKey: "Add your API key in Settings first. Your text is saved.",
    refused: "Claude would not correct this text. Try changing its content.",
  },

  set: {
    exam: "Exam", registered: "I have registered",
    corrections: "Help from Claude",
    keySaved: (end: string) => `A key ending in ${end} is saved.`,
    month: (sum: string, limit: string) => `About ${sum} of ${limit} used this month.`, over: "That is more than you planned.",
    emails: "Emails", questions: "Questions and sentences", total: (spent: string) => `Since you started: about ${spent}.`,
    limit: "Dollars a month", limitHow: "The bar only shows this amount and does not stop at it. Set a real limit in the Claude Console.",
    keyNone: "Claude corrects your emails, answers your questions and writes sentences to practise verb forms you got wrong, all with your own API key. Create a separate key with a monthly limit in the Claude Console and paste it here. It stays on this iPhone and is never part of a saved copy.",
    removeKey: "Remove the key", keyRemoved: "The key is removed.", key: "API key", checkKey: "Check and save the key", checking: "Checking the key with Claude.", keyWorks: "The key works and is saved on this iPhone.",
    copy: "Save a copy", lastCopy: (date: string) => `Last copy: ${date}.`, noCopy: "No copy saved yet.", copyWhy: "Your progress lives only on this iPhone, so save a copy to Files once a week.", copyToo: "Your progress is also part of every upload.",
    load: "Load a saved copy", badCopy: "This file is not a copy from this app, or it is damaged. Your progress has not changed.",
    incoming: (words: number, emails: number) => `This copy has ${plural(words, "word")} and ${plural(emails, "email")}. It replaces everything on this iPhone.`,
    replace: "Replace my progress", keep: "Keep what I have", loaded: "The copy is loaded.",
    data: {
      title: "Learning data", about: "The app can send your answers, your emails and your questions to Mephi to a private repository on GitHub, so that Claude can see how you learn and suggest improvements. The token stays on this iPhone and is never part of a saved copy.",
      create: "Create a token on GitHub", how: "Choose a fine-grained token for this one repository, with the permission Contents: Read and write.",
      repo: "Repository", repoHint: "name/repository", token: "Token", connect: "Check and save", checking: "Uploading for the first time.", works: "It works. Your data is uploaded.",
      to: (repo: string) => `Your data goes to ${repo}.`, last: (when: string) => `Last upload: ${when}.`, now: "Upload now", busy: "Uploading.",
      stop: "Stop and remove the token", stopped: "The token is removed. Nothing is uploaded any more.",
      why: {
        repo: "Write the repository like this: name/repository.", token: "GitHub does not accept this token. It is wrong or has expired.",
        access: "The token has no access. It needs this repository and the permission Contents: Read and write.", public: "This repository is public, so nothing was sent. Make it private first.",
        offline: "No connection to GitHub.", other: "The upload did not work. The app will try again later.",
      },
    },
    voice: "German voice", voiceHow: "Listen once. If you hear nothing, turn off silent mode and turn up the volume. If it sounds unclear, download a better German voice on your iPhone: Settings, Accessibility, Read & Speak, Voices.", sample: "Play a sample",
    mephi: "Mephi", mephiMoves: "Mephi moves", mephiHow: "Turn this off if his movement distracts you.",
    badge: "Number on the app icon", badgeShow: "Show how many questions are left in Wörter", badgeHow: "The iPhone asks whether the app may send notifications, but none are sent. The number only changes while the app is open.",
    badgeRefused: "The iPhone does not allow it. Turn on notifications for this app in Settings, Notifications, then try again.",
    placement: "Starting test", placementAgain: "Take it again", placementTake: "Take the starting test",
    reports: "Reported mistakes", copyList: "Copy the list",
  },
};
export type Texts = typeof en;

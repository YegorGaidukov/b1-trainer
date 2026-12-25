import type { Both } from "../lib/lang";
import type { Topic } from "../lib/types";
import type { Gender } from "./index";

/*
 * Theorie: one page for each rule, with a figure that shows it. In German text, *x* is highlighted, and *der:x* has the colour of der.
 * In the explanations German stands between stars. `tests/theory.test.ts` checks the limits: at most three figures, three rules and two examples.
 */

export type Figure = { title?: Both } & (
  /** Sentences in columns, so that one sees which place a word has. "move" draws the way of the verb from the second place to the end. */
  | { kind: "order"; heads?: (string | Both)[]; rows: ({ label?: string; note?: Both; cells: string[] } | "move")[] }
  /** The first cell names the row. A highlight that is a whole cell fills it. */
  | { kind: "table"; heads: string[]; rows: string[][] }
  /** From top to bottom along a line. `now` is the filled point. */
  | { kind: "line"; stops: { now?: true; items: { name?: string; de: string; when?: Both }[] }[] }
  /** A question or a case on the left, what follows from it on the right. */
  | { kind: "choose"; rows: { ask: Both; de: string }[] }
  /** A word made of parts. */
  | { kind: "build"; rows: { from: string; parts: string[]; to?: string }[] }
  | { kind: "genders"; rows: { g: Gender; words: string[] }[] }
  /** What belongs to one word, such as the verbs of a preposition. */
  | { kind: "groups"; rows: { head: string; words: string[] }[] }
  /** Sentences that become one, from top to bottom. */
  | { kind: "steps"; rows: { de: string; note: Both }[] }
  /** Into the box or in the box, and the nine places around it. */
  | { kind: "where" } | { kind: "spots" }
);
export interface Page { id: string; title: Both; line: Both; /** The topic of Grammatik that shows the first figure above its rules. */ topic?: Topic; figures: Figure[]; rules: Both[]; examples: { de: string; meaning: Both }[] }

export type Colour = "topic" | Gender;
/** Splits a text into plain and highlighted pieces. */
export const pieces = (text: string): { text: string; as?: Colour }[] => text.split("*").map((x, i) => {
  const [, g, rest] = /^(?:(der|die|das):)?(.*)$/s.exec(x)!;
  return i % 2 ? { text: rest, as: (g as Gender) ?? "topic" } : { text: x };
}).filter((x) => x.text);
export const plainText = (text: string) => pieces(text).map((x) => x.text).join("");

export const PAGES: Page[] = [
  {
    id: "endings",
    title: { en: "Verb endings", ru: "Окончания глаголов" },
    line: { en: "The ending shows who does it.", ru: "Окончание показывает, кто это делает." },
    figures: [
      { kind: "table", heads: ["", "machen", "haben", "sein"], rows: [
        ["ich", "mach*e*", "hab*e*", "*bin*"], ["du", "mach*st*", "ha*st*", "*bist*"], ["er, sie, es", "mach*t*", "ha*t*", "*ist*"],
        ["wir", "mach*en*", "hab*en*", "*sind*"], ["ihr", "mach*t*", "hab*t*", "*seid*"], ["sie, Sie", "mach*en*", "hab*en*", "*sind*"],
      ] },
      { kind: "table", title: { en: "Many verbs change their vowel, but only with du and er", ru: "У многих глаголов меняется гласная, но только с du и er" }, heads: ["ich", "du", "er", "wir"], rows: [
        ["fahre", "f*ä*hrst", "f*ä*hrt", "fahren"], ["nehme", "n*i*mmst", "n*i*mmt", "nehmen"], ["sehe", "s*ie*hst", "s*ie*ht", "sehen"],
      ] },
    ],
    rules: [
      { en: "Ask who does it, then take the ending: *ich habe*, but *er hat*.", ru: "Спроси себя, кто это делает, и бери окончание: *ich habe*, но *er hat*." },
      { en: "Modal verbs have no ending with ich and er: *ich kann*, *er kann*. But *ich möchte*, *er möchte*.", ru: "У модальных глаголов с ich и er окончания нет: *ich kann*, *er kann*. Но *ich möchte*, *er möchte*." },
    ],
    examples: [
      { de: "Er *hat* heute keine Zeit.", meaning: { en: "He has no time today.", ru: "У него сегодня нет времени." } },
      { de: "Ich *bin* müde, und du *bist* auch müde.", meaning: { en: "I am tired, and you are tired too.", ru: "Я устал, и ты тоже устал." } },
    ],
  },
  {
    id: "position", topic: "word-order",
    title: { en: "Where the verb goes", ru: "Место глагола" },
    line: { en: "In a statement: second place, or the very end.", ru: "В утверждении: второе место или самый конец." },
    figures: [
      { kind: "order", heads: ["1", "2", "", { en: "end", ru: "конец" }], rows: [
        { cells: ["Ich", "*habe*", "heute viel", "gelernt."] },
        { cells: ["Heute", "*habe*", "ich viel", "gelernt."] },
        "move",
        { cells: ["weil", "ich", "heute viel", "gelernt *habe*."] },
      ] },
      { kind: "order", title: { en: "A wenn part at the start fills the first place", ru: "Часть с wenn в начале занимает первое место" }, heads: ["1", "2", "", { en: "end", ru: "конец" }], rows: [
        { cells: ["Wenn ich Zeit habe,", "*rufe*", "ich dich", "*an*."] },
      ] },
    ],
    rules: [
      { en: "The verb that changes with the person moves to the end after *weil, dass, wenn, ob, obwohl, bevor, damit*.", ru: "Глагол, который спрягается, уходит в конец после *weil, dass, wenn, ob, obwohl, bevor, damit*." },
      { en: "Separable verbs join up again there: *ich stehe auf*, but *wenn ich aufstehe*.", ru: "Отделяемая приставка там прирастает к глаголу: *ich stehe auf*, но *wenn ich aufstehe*." },
    ],
    examples: [
      { de: "Er sagt, dass er morgen nicht kommen *kann*.", meaning: { en: "He says that he cannot come tomorrow.", ru: "Он говорит, что завтра не сможет прийти." } },
    ],
  },
  {
    id: "connectors", topic: "connectors",
    title: { en: "Connecting sentences", ru: "Слова-связки" },
    line: { en: "Three groups, and in each the verb has another place.", ru: "Три группы, и в каждой у глагола своё место." },
    figures: [
      { kind: "order", rows: [
        { label: "und, aber, oder, denn, sondern", note: { en: "Nothing moves.", ru: "Ничего не меняется." }, cells: ["denn", "ich", "*bin*", "krank"] },
        { label: "deshalb, trotzdem, außerdem, dann", note: { en: "At the start, the verb comes right after.", ru: "Если стоят в начале, глагол сразу после них." }, cells: ["deshalb", "*bleibe*", "ich", "zu Hause"] },
        { label: "weil, obwohl, dass, wenn, damit", note: { en: "The verb goes to the end.", ru: "Глагол уходит в конец." }, cells: ["weil", "ich", "krank", "*bin*"] },
      ] },
      { kind: "choose", title: { en: "Which one do I need?", ru: "Какое слово взять?" }, rows: [
        { ask: { en: "Why?", ru: "Почему?" }, de: "weil, denn" },
        { ask: { en: "What follows from it?", ru: "Что из этого следует?" }, de: "deshalb" },
        { ask: { en: "In spite of what?", ru: "Несмотря на что?" }, de: "obwohl" },
        { ask: { en: "What happens anyway?", ru: "Что всё равно происходит?" }, de: "trotzdem" },
        { ask: { en: "What for?", ru: "Зачем?" }, de: "damit" },
      ] },
    ],
    rules: [],
    examples: [
      { de: "Ich bin krank, deshalb *bleibe* ich zu Hause.", meaning: { en: "I am ill, so I am staying at home.", ru: "Я болею, поэтому остаюсь дома." } },
      { de: "Ich bleibe zu Hause, weil ich krank *bin*.", meaning: { en: "I am staying at home because I am ill.", ru: "Я остаюсь дома, потому что болею." } },
    ],
  },
  {
    id: "tenses",
    title: { en: "The tenses", ru: "Времена" },
    line: { en: "From the past at the top to the future at the bottom.", ru: "Сверху прошлое, снизу будущее." },
    figures: [
      { kind: "line", stops: [
        { items: [{ name: "Plusquamperfekt", de: "Ich *hatte* schon *gegessen*.", when: { en: "Before something else in the past", ru: "Раньше другого события в прошлом" } }] },
        { items: [
          { name: "Perfekt", de: "Ich *habe* Pizza *gegessen*.", when: { en: "When you talk or write to friends", ru: "В разговоре и в письмах друзьям" } },
          { name: "Präteritum", de: "Ich *war* müde.", when: { en: "With sein, haben and modal verbs, and in stories", ru: "С sein, haben и модальными глаголами, а ещё в рассказах" } },
        ] },
        { now: true, items: [{ name: "Präsens", de: "Ich *esse* gerade.", when: { en: "Now, habits, and plans with a time word", ru: "То, что сейчас, привычки, а со словом вроде morgen и планы" } }] },
        { items: [{ name: "Futur", de: "Es *wird* morgen *regnen*.", when: { en: "Forecasts, promises and guesses", ru: "Прогнозы, обещания и догадки" } }] },
      ] },
    ],
    rules: [
      { en: "Perfekt and Präteritum mean the same time. The verb and the situation decide which one you use.", ru: "Perfekt и Präteritum говорят об одном и том же времени. Что выбрать, зависит от глагола и ситуации." },
      { en: "For plans the Präsens is enough: *Morgen fahre ich nach Jena.*", ru: "Для планов хватает Präsens: *Morgen fahre ich nach Jena.*" },
    ],
    examples: [
      { de: "Nachdem ich *gegessen hatte*, *bin* ich ins Bett *gegangen*.", meaning: { en: "After I had eaten, I went to bed.", ru: "Когда я поел, я лёг спать." } },
    ],
  },
  {
    id: "perfect", topic: "perfect",
    title: { en: "haben or sein", ru: "haben или sein" },
    line: { en: "How to make the Perfekt.", ru: "Как построить Perfekt." },
    figures: [
      { kind: "choose", rows: [
        { ask: { en: "From A to B?", ru: "Из A в B?" }, de: "er *ist* gefahren" },
        { ask: { en: "A new state?", ru: "Новое состояние?" }, de: "er *ist* aufgewacht" },
        { ask: { en: "sein, bleiben, passieren?", ru: "Это sein, bleiben, passieren?" }, de: "er *ist* geblieben" },
        { ask: { en: "Everything else", ru: "Всё остальное" }, de: "er hat gemacht" },
      ] },
      { kind: "build", title: { en: "The participle", ru: "Причастие" }, rows: [
        { from: "machen", parts: ["*ge*", "mach", "*t*"] }, { from: "schreiben", parts: ["*ge*", "schrieb", "*en*"] }, { from: "einkaufen", parts: ["ein", "*ge*", "kauf", "*t*"] },
        { from: "besuchen", parts: ["besuch", "*t*"] }, { from: "studieren", parts: ["studier", "*t*"] },
      ] },
    ],
    rules: [
      { en: "No extra *ge* after be-, ver-, er-, ent-, ge- (*gehören, gehört*) or with verbs ending in -ieren.", ru: "*ge* не добавляй после приставок be-, ver-, er-, ent-, ge- (*gehören, gehört*) и к глаголам на -ieren." },
      { en: "Most irregular participles end in *-en*, often with a new vowel. A few end in *-t*: *gebracht, gedacht, gewusst*.", ru: "У большинства неправильных глаголов причастие кончается на *-en*, часто с другой гласной. У некоторых на *-t*: *gebracht, gedacht, gewusst*." },
      { en: "With an Akkusativ object or sich it is usually *haben*: *Ich habe das Paket gebracht. Ich habe mich erkältet.* Also *hat angefangen, hat zugenommen*.", ru: "С дополнением в Akkusativ или с sich обычно *haben*: *Ich habe das Paket gebracht. Ich habe mich erkältet.* И ещё *hat angefangen, hat zugenommen*." },
    ],
    examples: [
      { de: "Wir *sind* nach Berlin *gefahren* und *haben* Freunde *besucht*.", meaning: { en: "We went to Berlin and visited friends.", ru: "Мы съездили в Берлин и навестили друзей." } },
    ],
  },
  {
    id: "articles",
    title: { en: "der, die or das", ru: "der, die или das" },
    line: { en: "Often the ending tells you.", ru: "Часто подсказывает окончание." },
    figures: [
      { kind: "genders", rows: [
        { g: "der", words: ["Lehr*der:ling*", "Tour*der:ismus*", "Montag", "Januar", "Sommer"] },
        { g: "die", words: ["Wohn*die:ung*", "Frei*die:heit*", "Möglich*die:keit*", "Freund*die:schaft*", "Situa*die:tion*", "Universi*die:tät*"] },
        { g: "das", words: ["Mäd*das:chen*", "Stud*das:ium*", "Essen", "Lesen"] },
      ] },
      { kind: "build", title: { en: "The last part of a long word decides", ru: "В длинном слове решает последняя часть" }, rows: [
        { from: "das Haus, die Tür", parts: ["Haus", "*die:tür*"], to: "die Haustür" },
      ] },
    ],
    rules: [
      { en: "Days, months and seasons are *der*. Verbs used as nouns are *das*: *das Essen*.", ru: "Дни недели, месяцы и времена года: *der*. Глаголы, ставшие существительными, *das*: *das Essen*." },
      { en: "Words ending in -e are mostly *die*: *die Lampe*. Words for men are not: *der Kollege*.", ru: "Слова на -e обычно *die*: *die Lampe*. Но не про мужчин: *der Kollege*." },
      { en: "Where nothing helps, learn the noun with its article.", ru: "Если подсказки нет, учи слово сразу с артиклем." },
    ],
    examples: [],
  },
  {
    id: "cases", topic: "cases",
    title: { en: "The cases", ru: "Падежи" },
    line: { en: "The article shows what a noun does in the sentence.", ru: "Артикль показывает роль слова в предложении." },
    figures: [
      { kind: "table", heads: ["Nominativ", "Akkusativ", "Dativ"], rows: [
        ["der Mann", "*der:den Mann*", "*der:dem Mann*"], ["die Frau", "die Frau", "*die:der Frau*"], ["das Kind", "das Kind", "*das:dem Kind*"], ["die Leute", "die Leute", "*den Leuten*"],
      ] },
      { kind: "order", title: { en: "Who gives what to whom?", ru: "Кто кому что даёт?" }, heads: ["wer?", "", "wem?", "was?"], rows: [
        { cells: ["*der:Der Mann*", "gibt", "*die:der Frau*", "*der:den Ball*."] },
      ] },
    ],
    rules: [
      { en: "In the Akkusativ only the article *der* changes, to *den*. A few nouns add -n too: *den Kollegen*.", ru: "В Akkusativ меняется только артикль *der*, получается *den*. Некоторые слова тоже получают -n: *den Kollegen*." },
      { en: "In the Dativ everything changes. In the plural the noun also gets an -n, unless it ends in -n or -s: *mit den Kindern*, but *mit den Autos*.", ru: "В Dativ меняется всё. Во множественном числе и само слово получает -n, если не кончается на -n или -s: *mit den Kindern*, но *mit den Autos*." },
      { en: "The colour is the gender, so *der Frau* has the colour of *die*.", ru: "Цвет показывает род, поэтому *der Frau* того же цвета, что и *die*." },
    ],
    examples: [],
  },
  {
    id: "prepositions", topic: "cases",
    title: { en: "Prepositions", ru: "Предлоги" },
    line: { en: "The preposition decides the case. With nine of them it also depends on the question.", ru: "Какой будет падеж, решает предлог. У девяти предлогов важен ещё и вопрос." },
    figures: [
      { kind: "where", title: { en: "With in, an, auf and six more", ru: "С in, an, auf и ещё шестью" } },
      { kind: "spots", title: { en: "These are the nine", ru: "Вот эти девять" } },
      { kind: "groups", title: { en: "The others always take the same case", ru: "У остальных падеж всегда один" }, rows: [
        { head: "Dativ", words: ["aus", "bei", "mit", "nach", "seit", "von", "zu", "gegenüber"] },
        { head: "Akkusativ", words: ["durch", "für", "gegen", "ohne", "um"] },
      ] },
    ],
    rules: [
      { en: "Short forms: *in dem = im*, *in das = ins*, *an dem = am*, *zu dem = zum*, *zu der = zur*.", ru: "Короткие формы: *in dem = im*, *in das = ins*, *an dem = am*, *zu dem = zum*, *zu der = zur*." },
    ],
    examples: [
      { de: "Ich lege das Buch *auf den* Tisch.", meaning: { en: "I put the book on the table.", ru: "Я кладу книгу на стол." } },
      { de: "Das Buch liegt *auf dem* Tisch.", meaning: { en: "The book is on the table.", ru: "Книга лежит на столе." } },
    ],
  },
  {
    id: "adjectives", topic: "adjectives",
    title: { en: "Adjective endings", ru: "Окончания прилагательных" },
    line: { en: "Learn where -en stands, and you know most of it.", ru: "Запомни, где стоит -en, и ты знаешь большую часть." },
    figures: [
      { kind: "table", title: { en: "After der, die, das", ru: "После der, die, das" }, heads: ["", "Nominativ", "Akkusativ", "Dativ"], rows: [
        ["*der:der*", "-e", "*-en*", "*-en*"], ["*die:die*", "-e", "-e", "*-en*"], ["*das:das*", "-e", "-e", "*-en*"], ["Plural", "*-en*", "*-en*", "*-en*"],
      ] },
      { kind: "table", title: { en: "After ein, kein, mein three endings are different", ru: "После ein, kein, mein другие только три окончания" }, heads: ["", "Nominativ", "Akkusativ", "Dativ"], rows: [
        ["*der:der*", "*der:-er*", "*-en*", "*-en*"], ["*die:die*", "-e", "-e", "*-en*"], ["*das:das*", "*das:-es*", "*das:-es*", "*-en*"], ["Plural", "*-en*", "*-en*", "*-en*"],
      ] },
    ],
    rules: [
      { en: "*ein* does not show the gender, so the adjective does: *der* gives *-er*, *das* gives *-es*.", ru: "По *ein* род не видно, поэтому его показывает прилагательное: *der* даёт *-er*, *das* даёт *-es*." },
      { en: "Without an article the adjective takes the ending of *der, die, das*: *kalter Kaffee*, *kaltes Wasser*, *mit kaltem Wasser*.", ru: "Без артикля прилагательное берёт окончание от *der, die, das*: *kalter Kaffee*, *kaltes Wasser*, *mit kaltem Wasser*." },
      { en: "No ending after sein, werden, bleiben: *Der Kaffee ist kalt.*", ru: "После sein, werden, bleiben окончания нет: *Der Kaffee ist kalt.*" },
    ],
    examples: [
      { de: "Das ist mein neu*er* Chef.", meaning: { en: "This is my new boss.", ru: "Это мой новый начальник." } },
      { de: "Ich spreche mit meinem neu*en* Chef.", meaning: { en: "I am talking to my new boss.", ru: "Я разговариваю со своим новым начальником." } },
    ],
  },
  {
    id: "verb-prepositions", topic: "verb-prepositions",
    title: { en: "Verbs with prepositions", ru: "Глаголы с предлогами" },
    line: { en: "Learn the verb and its preposition as one word.", ru: "Учи глагол и предлог как одно слово." },
    figures: [
      { kind: "groups", title: { en: "With the Akkusativ", ru: "С Akkusativ" }, rows: [
        { head: "auf", words: ["warten", "antworten", "sich freuen", "sich vorbereiten"] }, { head: "über", words: ["sprechen", "sich ärgern", "sich freuen"] },
        { head: "um", words: ["bitten", "sich kümmern", "sich bewerben"] }, { head: "an", words: ["denken", "sich erinnern"] }, { head: "für", words: ["sich interessieren", "danken"] },
      ] },
      { kind: "groups", title: { en: "With the Dativ", ru: "С Dativ" }, rows: [
        { head: "mit", words: ["sprechen", "anfangen", "telefonieren"] }, { head: "von", words: ["träumen", "erzählen", "abhängen"] }, { head: "an", words: ["teilnehmen"] },
        { head: "nach", words: ["fragen"] }, { head: "vor", words: ["Angst haben"] }, { head: "zu", words: ["gehören", "einladen"] },
      ] },
      { kind: "choose", title: { en: "Asking and answering", ru: "Вопрос и ответ" }, rows: [
        { ask: { en: "A thing?", ru: "Про вещь?" }, de: "*Worauf* wartest du? Auf den Bus. Ich warte auch *darauf*." }, { ask: { en: "A person?", ru: "Про человека?" }, de: "*Auf wen* wartest du? Auf Ben. Ich warte auch *auf ihn*." },
      ] },
    ],
    rules: [
      { en: "*sich freuen auf* looks ahead, *sich freuen über* is about what is already there.", ru: "*sich freuen auf* смотрит вперёд, *sich freuen über* про то, что уже есть." },
    ],
    examples: [
      { de: "Ich freue mich *auf den* Urlaub.", meaning: { en: "I am looking forward to the holiday.", ru: "Я с нетерпением жду отпуска." } },
      { de: "Ich freue mich *über das* Geschenk.", meaning: { en: "I am happy about the present.", ru: "Я радуюсь подарку." } },
    ],
  },
  {
    id: "relative", topic: "relative",
    title: { en: "Relative clauses", ru: "Придаточные с der, die, das" },
    line: { en: "Two sentences about one person or thing become one.", ru: "Два предложения об одном и том же становятся одним." },
    figures: [
      { kind: "steps", rows: [
        { de: "Das ist *der:der Kollege*.", note: { en: "The noun gives the gender: der.", ru: "Существительное даёт род: der." } },
        { de: "Ich habe *ihm* geholfen.", note: { en: "Its job here gives the case: helfen takes the Dativ.", ru: "Роль здесь даёт падеж: helfen требует Dativ." } },
        { de: "Das ist der Kollege, *der:dem* ich geholfen *habe*.", note: { en: "der in the Dativ is dem. The verb goes to the end.", ru: "der в Dativ будет dem. Глагол уходит в конец." } },
      ] },
      { kind: "table", title: { en: "Like the articles, only the marked forms are longer", ru: "Формы как у артиклей, только выделенные длиннее" }, heads: ["", "Nom.", "Akk.", "Dat.", "Gen."], rows: [
        ["*der:der*", "der", "den", "dem", "*dessen*"], ["*die:die*", "die", "die", "der", "*deren*"], ["*das:das*", "das", "das", "dem", "*dessen*"], ["Plural", "die", "die", "*denen*", "*deren*"],
      ] },
    ],
    rules: [
      { en: "A preposition goes in front: *die Stadt, in der ich wohne*.", ru: "Предлог ставь впереди: *die Stadt, in der ich wohne*." },
      { en: "*dessen* and *deren* mean “whose”.", ru: "*dessen* и *deren* значат «чей»: «сын которого», «сын которой», «сын которых»." },
    ],
    examples: [
      { de: "Das ist die Frau, *deren* Sohn in Jena studiert.", meaning: { en: "That is the woman whose son studies in Jena.", ru: "Это женщина, сын которой учится в Йене." } },
    ],
  },
  {
    id: "konjunktiv", topic: "konjunktiv",
    title: { en: "Polite and not real", ru: "Вежливо и нереально" },
    line: { en: "Konjunktiv II of these four: the Präteritum with two dots.", ru: "Konjunktiv II у этих четырёх: Präteritum с двумя точками." },
    figures: [
      { kind: "table", heads: ["", "Präteritum", "Konjunktiv II"], rows: [
        ["haben", "ich hatte", "ich h*ä*tte"], ["sein", "ich war", "ich w*ä*r*e*"], ["können", "ich konnte", "ich k*ö*nnte"], ["werden", "ich wurde", "ich w*ü*rde"],
      ] },
      { kind: "line", title: { en: "From direct to polite", ru: "От прямого к вежливому" }, stops: [
        { items: [{ de: "Ich *will* einen Termin." }] }, { items: [{ de: "Ich *möchte* einen Termin." }] }, { items: [{ de: "Ich *hätte gern* einen Termin." }] }, { items: [{ de: "*Könnte* ich bitte einen Termin bekommen?" }] },
      ] },
    ],
    rules: [
      { en: "With most other verbs use *würde* and the infinitive at the end: *Ich würde kommen.*", ru: "С большинством других глаголов бери *würde* и инфинитив в конце: *Ich würde kommen.*" },
      { en: "For advice use *sollen*, which gets no dots: *Du solltest mehr schlafen.*", ru: "Для совета бери *sollen*, у него точек нет: *Du solltest mehr schlafen.*" },
    ],
    examples: [
      { de: "Wenn ich Zeit *hätte*, *würde* ich *kommen*.", meaning: { en: "If I had time, I would come.", ru: "Если бы у меня было время, я бы пришёл." } },
    ],
  },
];

/** The main figure of every page about a topic of Grammatik. */
export const figuresOf = (topic: Topic): Figure[] => PAGES.filter((p) => p.topic === topic).map((p) => p.figures[0]);

import type { Both } from "../lib/lang";
import type { Topic } from "../lib/types";
import type { Gender } from "./index";

/*
 * Theorie: one page for each rule. The scheme shows it, one sentence says it, and what is good to know besides is folded away.
 * The German and the scheme are the same for everyone. The second lines and the explanations are not translations of each other: the Russian ones
 * start from the Russian parallel, because there it is often the same (genders, cases, "бы") or tellingly different, and the English ones are simpler.
 * Marks: in a scheme and an example *x* is highlighted, *der:x* in the colour of der and *paper:x* on paper. In a sentence German stands between stars.
 */

/** German, and below or beside it what it means. */
type Pair = [de: string, meaning: Both];
export type Scheme =
  /** A verb with its persons. "_" in a meaning is an empty place, where the other language has no word. */
  | { kind: "persons"; rows: Pair[] }
  /** Five moments on a line, from the past down to the future. The second and the third are the same time. */
  | { kind: "times"; rows: [de: string, meaning: Both, name: string][] }
  | { kind: "helpers"; slabs: { head: string; rows: [de: string, meaning: Both, icon?: Icon][] }[] }
  | { kind: "dots"; rows: [from: Pair | null, to: Pair][] }
  /** Two sentences side by side, read downwards. The verb goes from its empty place (null) to the end. */
  | { kind: "way"; left: Pair[]; right: (Pair | null)[] }
  | { kind: "columns"; columns: { words: string[]; meaning: Both; same: Pair[] }[] }
  /** One noun and what it does in three relative clauses. */
  | { kind: "jobs"; of: Gender | "topic"; noun: Pair; rows: [pronoun: string, rest: string, meaning: Both][] }
  | { kind: "nouns"; rows: { of: Gender; words: Pair[] }[] }
  | { kind: "cases"; heads: Pair[]; rows: { of: Gender | "topic"; cells: string[] }[] }
  /** Into the box or in the box, and the nine places around it. */
  | { kind: "where"; halves: { ask: Pair; de: Pair; case: string }[] } | { kind: "spots"; meanings: Record<Spot, Both> }
  /** The area of -en. `ein`: with the three endings that are different after ein. */
  | { kind: "area"; ein: boolean; plural: Both }
  | { kind: "prepositions"; rows: [verb: string, meaning: Both, name: string][] };
export type Icon = "go" | "new" | "stay";
export type Spot = "in" | "an" | "auf" | "über" | "unter" | "neben" | "vor" | "hinter" | "zwischen";

/** What the switch at the top changes. A page without a switch has one view. */
export interface View { tab?: string | Both; scheme: Scheme; examples?: Pair[]; lead?: Both; note?: Both }
/** `pairs`: German on the left, what it means or answers on the right. */
export interface Fold { title: string; pairs?: [string, string][]; text?: string[] }
export interface Page {
  id: string; title: Both; /** The topic of Grammatik that shows the scheme above its rules. */ topic?: Topic;
  views: View[] | Both<View[]>; /** The view that is open first. */ first?: number; more?: Scheme; /** For all views. */ lead?: Both; folds: Both<Fold[]>;
}
/** What VoiceOver says for a drawing. */
export const ALT = {
  way: { en: "After weil the verb moves from second place to the end", ru: "После weil глагол уходит со второго места в конец" },
  times: { en: "A line from the past at the top to the future at the bottom", ru: "Линия времени: сверху прошлое, внизу будущее" },
  into: { en: "A ball goes into a box", ru: "Мяч летит в коробку" }, inside: { en: "A ball lies in a box", ru: "Мяч лежит в коробке" },
  go: { en: "From one place to another", ru: "Движение из одного места в другое" }, new: { en: "A new state", ru: "Новое состояние" }, stay: { en: "Stays where it is", ru: "Остаётся на месте" },
  area: { en: "The area of -en: the whole Dativ, the whole plural, and der in the Akkusativ. Everything else has -e", ru: "Область -en: весь Dativ, всё множественное число и der в Akkusativ. В остальных клетках -e" },
  areaEin: { en: "The area of -en is the same. Outside it der has -er and das has -es, and die has -e", ru: "Область -en та же. Вне её у der окончание -er, у das -es, у die -e" },
} satisfies Record<string, Both>;

export type Colour = "topic" | "paper" | Gender;
/** Splits a text into plain and highlighted pieces. */
export const pieces = (text: string): { text: string; as?: Colour }[] => text.split("*").map((x, i) => {
  const [, colour, rest] = /^(?:(der|die|das|paper):)?(.*)$/s.exec(x)!;
  return i % 2 ? { text: rest, as: (colour as Colour) ?? "topic" } : { text: x };
}).filter((x) => x.text);
export const plainText = (text: string) => pieces(text).map((x) => x.text).join("");

const b = (en: string, ru: string): Both => ({ en, ru });
const verb = (rows: string): Pair[] => rows.trim().split("\n").map((r) => { const [de, en, ru] = r.split("|").map((x) => x.trim()); return [de, b(en, ru)]; });
/** The three clauses about a noun are the same but for the pronoun. */
const jobs = (of: Gender | "topic", noun: Pair, [nom, akk, dat]: string[], [a, k, d]: string[], many = false): Scheme => ({ kind: "jobs", of, noun, rows: [
  [nom, many ? "hier wohnen" : "hier wohnt", b(many ? "*who* live here" : "*who* lives here", `*${a}* здесь ${many ? "живут" : "живёт"}`)],
  [akk, "ich kenne", b("*whom* I know", `*${k}* я знаю`)], [dat, "ich helfe", b("*whom* I help", `*${d}* я помогаю`)],
] });

/** The verbs are chosen for one language, so what they mean is written only in that one. */
const preps = (tab: Both, lead: string, rows: string): View => ({ tab, lead: b(lead, lead), scheme: { kind: "prepositions", rows: rows.trim().split("\n").map((r) => { const [de, meaning, name] = r.split("|").map((x) => x.trim()); return [de, b(meaning, meaning), name]; }) } });

export const PAGES: Page[] = [
  {
    id: "endings", title: b("Verb endings", "Окончания глаголов"),
    views: [
      { tab: "machen", scheme: { kind: "persons", rows: verb(`
        ich mach*e* | I do | я дела*ю*
        du mach*st* | you do | ты дела*ешь*
        er mach*t* | he do*es* | он дела*ет*
        wir mach*en* | we do | мы дела*ем*
        ihr mach*t* | you all do | вы дела*ете*
        sie mach*en* | they do | они дела*ют*`) }, lead: b("The ending shows who does it.", "Как в русском: окончание показывает, кто это делает.") },
      { tab: "haben", scheme: { kind: "persons", rows: verb(`
        ich hab*e* | I have | у меня есть
        du ha*st* | you have | у тебя есть
        er ha*t* | he has | у него есть
        wir hab*en* | we have | у нас есть
        ihr hab*t* | you all have | у вас есть
        sie hab*en* | they have | у них есть`) }, lead: b("The endings are the same, but du and er lose the b.", "По-русски «есть» не меняется. По-немецки форма меняется: ich habe, er hat.") },
      { tab: "sein", scheme: { kind: "persons", rows: verb(`
        ich *bin* | I am | я _ дома
        du *bist* | you are | ты _ дома
        er *ist* | he is | он _ дома
        wir *sind* | we are | мы _ дома
        ihr *seid* | you all are | вы _ дома
        sie *sind* | they are | они _ дома`) }, lead: b("Here the whole word changes, as in English.", "По-русски здесь пусто. По-немецки глагол нужен всегда: Ich bin zu Hause.") },
    ],
    folds: {
      en: [
        { title: "Three words for “you”", text: ["To one friend: *du machst*.", "To several friends: *ihr macht*.", "Politely, to one person or to many: *Sie machen*. The form is the same as for “they”."] },
        { title: "When the verb changes a little", text: ["Another vowel, only with du and er: *ich fahre, du fährst, er fährt*.", "The same with *nehme, nimmst, nimmt* and *sehe, siehst, sieht*.", "After -t or -d there is an extra e: *du arbeitest, er arbeitet*."] },
        { title: "When there is no ending", text: ["*ich kann, er kann*, *ich muss, er muss*, *ich will, er will*. But *ich möchte, er möchte*."] },
      ],
      ru: [
        { title: "Два немецких «вы»", text: ["Вежливо, даже к одному человеку: *Sie machen*. Форма та же, что у «они».", "К друзьям, когда их несколько: *ihr macht*."] },
        { title: "Когда меняется сам глагол", text: ["Другая гласная, только с du и er: *ich fahre, du fährst, er fährt*. По-русски так меняется согласная: могу, можешь.", "Так же *nehme, nimmst, nimmt* и *sehe, siehst, sieht*.", "После -t и -d появляется e: *du arbeitest, er arbeitet*."] },
        { title: "Когда окончания нет", text: ["*ich kann, er kann*, *ich muss, er muss*, *ich will, er will*. Но *ich möchte, er möchte*."] },
      ],
    },
  },
  {
    id: "tenses", title: b("The tenses", "Времена"),
    views: [{ scheme: { kind: "times", rows: [
      ["Ich hatte gegessen", b("I had eaten", "я уже поел"), "Plusquamperfekt"], ["Ich habe gegessen", b("I ate", "я ел, я поел"), "Perfekt"], ["Ich war satt", b("I was full", "я был сыт"), "Präteritum"],
      ["Ich esse", b("I am eating", "я ем"), "Präsens"], ["Ich werde essen", b("I will eat", "я буду есть, я поем"), "Futur"],
    ] } }],
    lead: b("Perfekt and Präteritum are the same time. Which one you use depends on the verb.", "По-немецки нет пары «ел» и «поел». Perfekt подходит для обоих."),
    folds: {
      en: [
        { title: "Perfekt or Präteritum", text: ["With sein, haben and modal verbs use the Präteritum: *ich war, ich hatte, ich konnte*.", "With other verbs use the Perfekt when you talk or write to friends: *ich habe gemacht*."] },
        { title: "When the Präsens is enough", text: ["For plans: *Morgen fahre ich nach Jena.*", "For what started earlier and still goes on: *Ich wohne seit fünf Jahren hier.* I have lived here for five years."] },
        { title: "What was earlier", text: ["*Nachdem ich gegessen hatte, bin ich ins Bett gegangen.* After I had eaten, I went to bed.", "Earlier than something else in the past: Plusquamperfekt."] },
      ],
      ru: [
        { title: "Perfekt или Präteritum", text: ["Время одно и то же. С sein, haben и модальными глаголами бери Präteritum: *ich war, ich hatte, ich konnte*.", "С другими глаголами в разговоре и в письмах друзьям бери Perfekt: *ich habe gemacht*."] },
        { title: "Где хватает Präsens", text: ["Планы, как в русском: *Morgen fahre ich nach Jena*, завтра я еду в Йену.", "То, что длится до сих пор: *Ich wohne seit fünf Jahren hier*, я живу здесь пять лет."] },
        { title: "Что было раньше", text: ["*Nachdem ich gegessen hatte, bin ich ins Bett gegangen.* Когда я поел, я лёг спать.", "Раньше другого события: Plusquamperfekt."] },
      ],
    },
  },
  {
    id: "perfect", topic: "perfect", title: b("haben or sein", "haben или sein"),
    views: [{ scheme: { kind: "helpers", slabs: [
      { head: "ich bin", rows: [["gefahren", b("went, drove", "поехал, ездил"), "go"], ["aufgewacht", b("woke up", "проснулся"), "new"], ["geblieben", b("stayed", "остался"), "stay"]] },
      { head: "ich habe", rows: [["gemacht", b("did, made", "делал, сделал")]] },
    ] } }],
    lead: b("sein for going somewhere and for a new state, haben for almost everything else.", "По-русски одно слово, по-немецки два. sein для движения куда-то и нового состояния, haben почти для всего остального."),
    folds: {
      en: [
        { title: "How to build gemacht", pairs: [["*ge*mach*t*", "machen"], ["*ge*schrieb*en*", "schreiben"], ["ein*ge*kauf*t*", "einkaufen"], ["besuch*t*", "besuchen"], ["studier*t*", "studieren"]], text: ["No extra ge: verbs with -ieren and with be-, ver-, er-, ent-, emp-, zer-, ge-."] },
        { title: "Easy to get wrong", text: ["With sich it is haben: *Ich habe mich erkältet.*", "Beginning and ending too: *Der Film hat angefangen.*", "“I was” is usually not in the Perfekt: *Ich war in Berlin.*"] },
        { title: "Also with sein", text: ["*ist gewesen* was, *ist passiert* happened, *ist geworden* became."] },
      ],
      ru: [
        { title: "Где мешает русский", text: ["«-ся» не значит sein: *Ich habe mich erkältet*, я простудился.", "«Начался» тоже с haben: *Der Film hat angefangen.*", "«Я был» обычно без Perfekt: *Ich war in Berlin.*"] },
        { title: "Как построить gemacht", pairs: [["*ge*mach*t*", "делать"], ["*ge*schrieb*en*", "писать"], ["ein*ge*kauf*t*", "делать покупки"], ["besuch*t*", "навещать"], ["studier*t*", "учиться в вузе"]], text: ["Без лишнего ge: глаголы на -ieren и с приставками be-, ver-, er-, ent-, emp-, zer-, ge-."] },
        { title: "Ещё с sein", text: ["*ist gewesen* был, *ist passiert* случилось, *ist geworden* стал."] },
      ],
    },
  },
  {
    id: "konjunktiv", topic: "konjunktiv", title: b("Polite and not real", "Вежливо и нереально"),
    views: [{ scheme: { kind: "dots", rows: [
      [["war", b("was", "был")], ["w*ä*re", b("*would* be", "был *бы*")]], [["hatte", b("had", "имел")], ["h*ä*tte", b("*would* have", "имел *бы*")]], [["konnte", b("was able to", "мог")], ["k*ö*nnte", b("*could*", "мог *бы*")]],
      [null, ["w*ü*rde kommen", b("*would* come, and so with most verbs", "пришёл *бы*, и так почти все глаголы")]],
    ] } }],
    lead: b("These verbs take the past and add two dots. war also gets an -e.", "По-русски к прошедшему времени добавляют «бы». По-немецки у этих глаголов две точки, а у war ещё и -e."),
    folds: {
      en: [
        { title: "If", text: ["*Wenn ich Zeit hätte, würde ich kommen.* If I had time, I would come.", "German uses this form in both parts."] },
        { title: "Asking politely", text: ["*Ich will einen Termin* sounds harsh.", "*Ich möchte einen Termin* or *Ich hätte gern einen Termin*: I would like an appointment.", "*Könnte ich bitte einen Termin bekommen?* Could I have an appointment, please?"] },
        { title: "Giving advice", text: ["*Du solltest mehr schlafen.* You should sleep more. sollen and wollen get no dots."] },
      ],
      ru: [
        { title: "Если бы", text: ["*Wenn ich Zeit hätte, würde ich kommen.* Если бы у меня было время, я бы пришёл.", "Как и «бы», эта форма стоит в обеих частях."] },
        { title: "Просить вежливо", text: ["*Ich will einen Termin*, я хочу. Звучит резко.", "*Ich möchte einen Termin* или *Ich hätte gern einen Termin*, я хотел бы.", "*Könnte ich bitte einen Termin bekommen?* Можно записаться на приём?"] },
        { title: "Дать совет", text: ["*Du solltest mehr schlafen.* Тебе стоило бы больше спать. У sollen и wollen точек нет."] },
      ],
    },
  },
  {
    id: "position", topic: "word-order", title: b("Where the verb goes", "Место глагола"),
    views: [{ scheme: { kind: "way",
      left: [["Ich", b("I", "я")], ["*muss*", b("must", "должен")], ["heute", b("today", "сегодня")], ["arbeiten", b("work", "работать")]],
      right: [["weil", b("because", "потому что")], ["ich", b("I", "я")], null, ["heute", b("today", "сегодня")], ["arbeiten", b("work", "работать")], ["*muss*", b("must", "должен")]],
    } }],
    lead: b("In a statement the verb comes second. After weil it goes to the very end.", "По-русски слова можно переставлять. В обычной немецкой фразе глагол второй, а после weil последний."),
    folds: {
      en: [
        { title: "Not always ich first", text: ["Another part can come first, but the verb stays second: *Am Montag arbeite ich.*", "A wenn part at the start counts as the first place: *Wenn ich Zeit habe, rufe ich dich an.*"] },
        { title: "The same as after weil", text: ["*dass* that, *ob* whether, *wenn* if, when, *obwohl* although, *bevor* before, *damit* so that.", "Separable verbs join up again: *ich stehe auf*, but *wenn ich aufstehe*."] },
      ],
      ru: [
        { title: "Где мешает русский", text: ["По-русски «В понедельник я работаю». По-немецки глагол стоит раньше, чем «я»: *Am Montag arbeite ich.*"] },
        { title: "Так же, как после weil", text: ["*dass* что, *ob* ли, *wenn* если, когда, *obwohl* хотя, *bevor* прежде чем, *damit* чтобы (цель)", "«Ли» это ob, а не wenn: *Ich weiß nicht, ob er kommt*, не знаю, придёт ли он.", "После «хочу» слово «чтобы» это dass: *Ich will, dass du kommst.*"] },
      ],
    },
  },
  {
    id: "connectors", topic: "connectors", title: b("Connecting sentences", "Слова-связки"),
    views: [{ scheme: { kind: "columns", columns: [
      { words: ["deshalb", "*bin*", "ich", "krank"], meaning: b("that is why", "поэтому"), same: [["trotzdem", b("still, anyway", "всё равно")], ["außerdem", b("besides", "кроме того")], ["dann", b("then", "потом")]] },
      { words: ["denn", "ich", "*bin*", "krank"], meaning: b("because", "так как"), same: [["und", b("and", "и, а")], ["aber", b("but", "но, а")], ["sondern", b("but, after “not”", "а, после «не»")], ["oder", b("or", "или")]] },
      { words: ["weil", "ich", "krank", "*bin*"], meaning: b("because", "потому что"), same: [["dass", b("that", "что")], ["wenn", b("if, when", "если, когда")], ["obwohl", b("although", "хотя")], ["damit", b("so that", "чтобы (цель)")]] },
    ] } }],
    lead: b("The first word decides where the verb goes: right after it, one place later, or to the end.", "По-русски «я болен», без глагола. По-немецки нужен bin, и его место зависит от первого слова."),
    folds: {
      en: [
        { title: "Which word do I need?", pairs: [["weil, denn", "Why?"], ["deshalb", "What follows from it?"], ["obwohl", "In spite of what?"], ["trotzdem", "What happens anyway?"], ["damit", "What for?"]] },
        { title: "Three words for “when”", text: ["Once in the past: *Als ich Kind war*, when I was a child.", "Every time, or in the future: *Wenn ich Zeit habe*, when I have time.", "In a question: *Wann kommst du?* When are you coming?"] },
      ],
      ru: [
        { title: "Три немецких «а»", text: ["Не чай, а кофе: *nicht Tee, sondern Kaffee*", "Я работаю, а он спит: *Ich arbeite, und er schläft.*", "Чай вкусный, а кофе нет: *Der Tee ist gut, aber der Kaffee nicht.*"] },
        { title: "Три немецких «когда»", text: ["Один раз в прошлом: *Als ich Kind war*, когда я был ребёнком.", "Каждый раз или в будущем: *Wenn ich Zeit habe*, когда у меня есть время.", "В вопросе: *Wann kommst du?* Когда ты придёшь?"] },
      ],
    },
  },
  {
    id: "relative", topic: "relative", title: b("Relative clauses", "Который"),
    views: [
      { tab: "der", scheme: jobs("der", ["der Mann", b("the man", "мужчина")], ["der", "den", "dem"], ["который", "которого", "которому"]) },
      { tab: "die", scheme: jobs("die", ["die Frau", b("the woman", "женщина")], ["die", "die", "der"], ["которая", "которую", "которой"]) },
      { tab: "das", scheme: jobs("das", ["das Kind", b("the child", "ребёнок")], ["das", "das", "dem"], ["который", "которого", "которому"]) },
      { tab: b("Plural", "Мн. ч."), scheme: jobs("topic", ["die Leute", b("the people", "люди")], ["die", "die", "denen"], ["которые", "которых", "которым"], true) },
    ],
    lead: b("The noun before it gives the gender, the verb after it gives the case. The verb goes to the end.", "Как «который»: род от слова впереди, падеж от глагола. Но глагол уходит в конец."),
    folds: {
      en: [
        { title: "Prepositions and “whose”", text: ["The preposition goes in front and gives the case: *das Haus, in dem ich wohne*, the house I live in.", "“Whose” is *deren* after die and the plural, *dessen* after der and das: *die Frau, deren Sohn hier wohnt*."] },
        { title: "It cannot be left out", text: ["“The man I know” is always *der Mann, den ich kenne*, and there is always a comma."] },
      ],
      ru: [
        { title: "Предлог и «чей»", text: ["Предлог впереди, и падеж от него, как по-русски: *das Haus, in dem ich wohne*, дом, в котором я живу.", "«Сын которой» наоборот, сначала *deren*: *die Frau, deren Sohn hier wohnt*. Для der и das это *dessen*.", "Род бери у немецкого слова: ребёнок мужского рода, а *das Kind* среднего."] },
      ],
    },
  },
  {
    id: "articles", title: b("der, die or das", "der, die или das"),
    views: [{ scheme: { kind: "nouns", rows: [
      { of: "der", words: [["Lehr*er*", b("teacher", "учитель")], ["Tour*ismus*", b("tourism", "туризм")]] },
      { of: "die", words: [["Situa*tion*", b("situation", "ситуация")], ["Möglich*keit*", b("possibility", "возможность")], ["Frei*heit*", b("freedom", "свобода")], ["Zeit*ung*", b("newspaper", "газета")], ["Freund*schaft*", b("friendship", "дружба")], ["Universi*tät*", b("university", "университет")]] },
      { of: "das", words: [["Mäd*chen*", b("girl", "девочка")], ["Stud*ium*", b("studies", "учёба")]] },
    ] } }],
    lead: b("The end of the word often tells you the gender.", "Как в русском, род часто видно по концу слова. Но он бывает другим: девочка, а das Mädchen."),
    folds: {
      en: [
        { title: "The last part of a long word decides", text: ["*das Haus* and *die Tür* together are *die Haustür*, the front door."] },
        { title: "More hints", text: ["Days, months and seasons: *der Montag, der Januar, der Sommer*.", "Verbs used as nouns: *das Essen*, food.", "Words ending in -e are mostly die: *die Lampe*. Words for men are not: *der Kollege*.", "-er means der for jobs. Other words differ: *die Mutter*, *das Fenster*.", "Where nothing helps, learn the word with its article."] },
      ],
      ru: [
        { title: "Где мешает русский", text: ["Род не переводится: книга *das Buch*, дом *das Haus*, ложка *der Löffel*.", "Если подсказки нет, учи слово сразу с артиклем."] },
        { title: "В длинном слове решает конец", text: ["*das Haus* и *die Tür* вместе *die Haustür*, входная дверь."] },
        { title: "Ещё подсказки", text: ["Дни недели, месяцы и времена года: *der Montag, der Januar, der Sommer*.", "Глаголы, ставшие существительными: *das Essen*, еда.", "Слова на -e обычно die: *die Lampe*. Но не про мужчин: *der Kollege*.", "-er значит der у профессий. У других слов по-разному: *die Mutter*, *das Fenster*."] },
      ],
    },
  },
  {
    id: "cases", topic: "cases", title: b("The cases", "Падежи"),
    views: [{
      scheme: { kind: "cases", heads: [["Nominativ", b("who? what?", "кто? что?")], ["Akkusativ", b("whom? what?", "кого? что?")], ["Dativ", b("to whom?", "кому?")]], rows: [
        { of: "der", cells: ["der Mann", "*den* Mann", "*dem* Mann"] }, { of: "die", cells: ["die Frau", "die Frau", "*der* Frau"] }, { of: "das", cells: ["das Kind", "das Kind", "*dem* Kind"] }, { of: "topic", cells: ["die Leute", "die Leute", "*den* Leuten"] },
      ] },
      examples: [["*der:Der Mann* gibt *die:der Frau* *der:den Ball*.", b("*der:The man* gives *die:the woman* *der:the ball*.", "*der:Мужчина* даёт *die:женщине* *der:мяч*.")]],
      note: b("English shows this with word order, German with the article.", "Вопросы те же, что в русском. Но меняется артикль, а не само слово."),
    }],
    folds: {
      en: [
        { title: "Verbs with the Dativ", text: ["*helfen, danken, gehören, gefallen, schmecken, antworten, gratulieren*: *Ich helfe dir.*"] },
        { title: "When the noun changes too", text: ["Some nouns with der add -n or -en, except in the Nominativ: *den Kollegen, dem Studenten*.", "In the Dativ plural the noun gets an -n, unless its plural ends in -n or -s: *mit den Kindern*, but *mit den Autos*."] },
      ],
      ru: [
        { title: "Где падеж другой", text: ["Звоню *тебе*, но *Ich rufe dich an.*", "Благодарю *тебя*, но *Ich danke dir.*", "Поздравляю *тебя*, но *Ich gratuliere dir.*", "У меня нет *времени*, но *Ich habe keine Zeit.*"] },
        { title: "Когда меняется и слово", text: ["Некоторые слова с der получают -n или -en везде, кроме Nominativ: *den Kollegen, dem Studenten*.", "В Dativ множественного числа тоже -n, если форма множественного числа не кончается на -n или -s: *mit den Kindern*, но *mit den Autos*."] },
      ],
    },
  },
  {
    id: "prepositions", topic: "cases", title: b("Prepositions", "Предлоги"),
    views: [{ scheme: { kind: "where", halves: [
      { ask: ["Wohin?", b("where to?", "куда?")], de: ["in den Park", b("into the park", "в парк")], case: "Akkusativ" }, { ask: ["Wo?", b("where?", "где?")], de: ["in dem Park", b("in the park", "в парке")], case: "Dativ" },
    ] } }],
    more: { kind: "spots", meanings: { in: b("in", "в"), an: b("at, on", "у, на"), auf: b("on", "на"), über: b("above", "над"), unter: b("under", "под"), neben: b("next to", "рядом с"), vor: b("in front of", "перед"), hinter: b("behind", "за"), zwischen: b("between", "между") } },
    folds: {
      en: [
        { title: "Always the same case", text: ["Dativ: *aus, bei, mit, nach, seit, von, zu, gegenüber*", "Akkusativ: *durch, für, gegen, ohne, um*"] },
        { title: "Short forms", text: ["*in dem = im, in das = ins, an dem = am, zu dem = zum, zu der = zur*"] },
        { title: "Home and the doctor’s", text: ["Going home and being at home: *nach Hause* and *zu Hause*.", "To the doctor’s and at the doctor’s, both with the Dativ: *zum Arzt* and *beim Arzt*."] },
      ],
      ru: [
        { title: "Где мешает русский", text: ["«Перед», «над», «между» и «рядом с» падеж не меняют. По-немецки он меняется: *vor das Haus* куда, *vor dem Haus* где.", "Домой и дома: *nach Hause* и *zu Hause*.", "К врачу и у врача, оба раза Dativ: *zum Arzt* и *beim Arzt*."] },
        { title: "Падеж всегда один", text: ["Dativ: *aus, bei, mit, nach, seit, von, zu, gegenüber*", "Akkusativ: *durch, für, gegen, ohne, um*", "Короткие формы: *in dem = im, in das = ins, an dem = am, zu dem = zum, zu der = zur*"] },
      ],
    },
  },
  {
    // The soft hyphen is for very small phones, where the title does not fit on one line.
    id: "adjectives", topic: "adjectives", title: b("Adjective endings", "Прилага\u00adтельные"), first: 1,
    views: [
      { tab: "der, die, das", scheme: { kind: "area", ein: false, plural: b("Plural", "Мн. ч.") },
        examples: [["der neu*paper:e* Tisch", b("the new table", "новый стол")], ["am neu*en* Tisch", b("at the new table", "за новым столом")]],
        note: b("The article already shows the gender, so there are only two endings: -e and -en.", "Род уже видно по артиклю, поэтому окончаний всего два: -e и -en.") },
      { tab: "ein, kein, mein", scheme: { kind: "area", ein: true, plural: b("Plural", "Мн. ч.") },
        examples: [["ein neu*der:er* Tisch", b("a new table", "нов*der:ый* стол")], ["ein neu*das:es* Fenster", b("a new window", "нов*das:ое* окно")]],
        note: b("ein does not show the gender, so the adjective does.", "По ein род не видно. Его показывает прилагательное, как в русском.") },
    ],
    folds: {
      en: [
        { title: "No ending", text: ["After sein, werden, bleiben: *Das Fenster ist neu.*"] },
        { title: "Without an article", text: ["The adjective takes the ending of der, die, das: *kalter Kaffee*, *kaltes Wasser*, *neue Schuhe*, *mit kaltem Wasser*."] },
      ],
      ru: [
        { title: "Где мешает русский", text: ["По-русски окно *новое*. По-немецки после sein окончания нет: *Das Fenster ist neu.*", "Род бери у немецкого слова: дом мужского рода, а *ein neues Haus* среднего."] },
        { title: "Без артикля", text: ["Прилагательное берёт окончание от der, die, das: *kalter Kaffee*, *kaltes Wasser*, *neue Schuhe*, *mit kaltem Wasser*."] },
      ],
    },
  },
  {
    id: "verb-prepositions", topic: "verb-prepositions", title: b("Verbs with prepositions", "Глаголы с предлогами"),
    // Which prepositions are the same depends on the language, so each has its own verbs.
    views: {
      en: [
        preps(b("The same", "Тот же"), "The preposition is as in English. You can translate it word for word.", `
          sprechen *mit* | speak *with* | Dativ
          anfangen *mit* | start *with* | Dativ
          vergleichen *mit* | compare *with* | Dativ
          danken *für* | thank *for* | Akk.
          kämpfen *gegen* | fight *against* | Akk.`),
        preps(b("Different", "Другой"), "Not the preposition you expect. Learn it together with the verb.", `
          warten *auf* | wait *for* | Akk.
          denken *an* | think *of* | Akk.
          bitten *um* | ask *for* | Akk.
          teilnehmen *an* | take part *in* | Dativ
          Angst haben *vor* | be afraid *of* | Dativ`),
        preps(b("None", "Без него"), "English has no preposition here, German needs one.", `
          antworten *auf* | answer (an email) | Akk.
          sich erinnern *an* | remember | Akk.
          sich entscheiden *für* | choose | Akk.
          telefonieren *mit* | phone | Dativ
          sich treffen *mit* | meet (a friend) | Dativ`),
      ],
      ru: [
        preps(b("The same", "Тот же"), "Предлог как в русском. Его можно переводить слово в слово.", `
          antworten *auf* | отвечать *на* | Akk.
          danken *für* | благодарить *за* | Akk.
          sprechen *mit* | говорить *с* | Dativ
          abhängen *von* | зависеть *от* | Dativ
          gehören *zu* | относиться *к* | Dativ`),
        preps(b("Different", "Другой"), "Предлог не тот, что в русском. Учи его вместе с глаголом.", `
          denken *an* | думать *о* | Akk.
          bitten *um* | просить *о* | Akk.
          sich vorbereiten *auf* | готовиться *к* | Akk.
          sich ärgern *über* | злиться *на* | Akk.
          teilnehmen *an* | участвовать *в* | Dativ`),
        preps(b("None", "Без него"), "По-русски предлога нет, а по-немецки без него нельзя.", `
          warten *auf* | ждать | Akk.
          sich interessieren *für* | интересоваться | Akk.
          sich erinnern *an* | вспоминать | Akk.
          sich freuen *über* | радоваться | Akk.
          Angst haben *vor* | бояться | Dativ`),
      ],
    },
    folds: {
      en: [
        { title: "About what? About whom?", text: ["For a thing, one word: *Worüber sprecht ihr?* What are you talking about? *Darüber*, about that.", "For a person, two: *Über wen sprecht ihr?* Who are you talking about? *Über ihn*, about him."] },
        { title: "sich freuen: auf or über", text: ["What is still to come: *Ich freue mich auf den Urlaub*, I am looking forward to the holiday.", "What is already there: *Ich freue mich über das Geschenk*, I am happy about the present."] },
      ],
      ru: [
        { title: "О чём? О ком?", text: ["Про вещь одно слово: *Worüber sprecht ihr?* О чём вы говорите? *Darüber*, об этом.", "Про человека два: *Über wen sprecht ihr?* О ком вы говорите? *Über ihn*, о нём."] },
        { title: "Одно «о», разные предлоги", text: ["*denken an* думать о, *träumen von* мечтать о, *sich kümmern um* заботиться о, *fragen nach* спрашивать о"] },
        { title: "sich freuen: auf или über", text: ["То, что ещё будет: *Ich freue mich auf den Urlaub*, жду не дождусь отпуска.", "То, что уже есть: *Ich freue mich über das Geschenk*, радуюсь подарку."] },
      ],
    },
  },
];

/** The list of all rules in three groups: the verb, the sentence, the noun. */
export const GROUPS = [PAGES.slice(0, 4), PAGES.slice(4, 7), PAGES.slice(7)];
/** Every page about a topic of Grammatik. */
export const pagesOf = (topic: Topic) => PAGES.filter((p) => p.topic === topic);

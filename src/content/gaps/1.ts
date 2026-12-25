import type { GapSource } from ".";

export const set1: GapSource = {
  id: "1",
  letter: `
Liebe Miriam,
vielen Dank für deine lange E-Mail. Entschuldige bitte, {dass|als|damit} ich erst heute antworte. In den letzten Wochen {hatte|bin|wurde} ich sehr viel zu tun, denn ich habe eine neue Stelle gefunden!
Seit dem 1. März arbeite ich in {einem|einer|eines} kleinen Hotel am Bodensee. Die Kollegen sind nett, und mit meiner Chefin verstehe ich {mich|mir|sich} sehr gut. Am Anfang war alles neu für mich, {aber|oder|sondern} inzwischen kenne ich mich gut aus. Nur an die Arbeitszeiten muss ich mich noch gewöhnen: Wenn ich Frühdienst habe, muss ich schon um fünf Uhr {aufstehen|aufgestanden|aufzustehen}.
Eine Wohnung habe ich auch schon. Sie ist nicht groß, hat aber einen {schönen|schöne|schönem} Balkon, auf {dem|den|das} ich abends gern sitze und lese.
Hast du Lust, mich im Sommer {zu besuchen|besuchen|besucht}? Das Wetter ist dann meistens gut, und wir könnten {jeden|jedem|jeder} Tag schwimmen gehen.
Schreib mir bald!
Liebe Grüße
Tanja`,
  letterWhy: [
    { en: "After *Entschuldige*, *dass* introduces the reason for the apology. *damit* is for a goal, *als* for a moment in the past.", ru: "После *Entschuldige* то, за что извиняешься, вводит *dass*. *damit* говорит о цели, *als* о моменте в прошлом." },
    { en: "The expression is *viel zu tun haben*. In the past that is *hatte*.", ru: "Выражение звучит *viel zu tun haben*. В прошедшем это *hatte*." },
    { en: "*arbeiten in* says where, so it takes the dative: *das Hotel*, *in einem Hotel*.", ru: "*arbeiten in* отвечает на вопрос «где», поэтому нужен датив: *das Hotel*, *in einem Hotel*." },
    { en: "*sich verstehen* is reflexive. With *ich* the pronoun is *mich*.", ru: "Глагол *sich verstehen* возвратный. При *ich* местоимение будет *mich*." },
    { en: "The second part is a contrast to the first. *sondern* works only after a negation.", ru: "Вторая часть противопоставлена первой. *sondern* бывает только после отрицания." },
    { en: "After a modal verb like *muss* the infinitive stands without *zu*.", ru: "После модального глагола, такого как *muss*, инфинитив стоит без *zu*." },
    { en: "*einen* shows a masculine accusative, so the adjective ends in *-en*.", ru: "*einen* показывает мужской род в аккузативе, поэтому у прилагательного окончание *-en*." },
    { en: "The relative pronoun refers to *der Balkon*. She sits there, no movement, so it is dative: *auf dem*.", ru: "Относительное местоимение указывает на *der Balkon*. Она там сидит, движения нет, значит датив: *auf dem*." },
    { en: "*Lust haben* is followed by an infinitive with *zu*.", ru: "После *Lust haben* идёт инфинитив с *zu*." },
    { en: "Time without a preposition is accusative: *der Tag*, *jeden Tag*.", ru: "Время без предлога стоит в аккузативе: *der Tag*, *jeden Tag*." },
  ],
  advert: "Sprachcafé International\nSprechen Sie gern mit Menschen aus aller Welt? Wir suchen Freiwillige, die einmal in der Woche eine Gesprächsgruppe leiten. Donnerstags, 18 bis 20 Uhr, in der Stadtbibliothek.\nKontakt: Eva Lindner",
  reply: `
Sehr geehrte Frau Lindner,
ich habe Ihre Anzeige in der Zeitung gelesen und {würde} gern bei Ihnen mitarbeiten.
Ich komme {ursprünglich} aus Brasilien, lebe aber {seit} acht Jahren in Deutschland. Am Anfang war die Sprache sehr schwer für mich. {Deshalb} weiß ich, wie wichtig es ist, dass man viel spricht und keine Angst {vor} Fehlern hat. Außerdem lerne ich {gerne} neue Leute kennen.
Ich habe noch nie eine Gruppe geleitet. {Trotzdem} glaube ich, dass ich die Aufgabe schaffen kann.
Nun habe ich noch einige Fragen: {Muss} man jede Woche kommen, {oder} sind auch zwei Abende im Monat möglich? Und bekommt man am Anfang Hilfe von jemandem, {der} schon Erfahrung hat?
Über eine Antwort würde ich mich sehr freuen.
Mit freundlichen Grüßen
Rafael Souza`,
  replyWhy: [
    { en: "*würde gern* with an infinitive is a polite wish.", ru: "*würde gern* с инфинитивом выражает вежливое желание." },
    { en: "*Ich komme ursprünglich aus* says where someone is from when they live somewhere else now.", ru: "*Ich komme ursprünglich aus* говорят, когда человек родом из одного места, а живёт в другом." },
    { en: "*seit* with the dative: it began in the past and is still true.", ru: "*seit* с дативом: началось в прошлом и длится до сих пор." },
    { en: "The sentence says what follows from the one before. The verb comes right after *Deshalb*.", ru: "Предложение говорит, что следует из предыдущего. Сразу после *Deshalb* стоит глагол." },
    { en: "The expression is *Angst haben vor* with the dative.", ru: "Выражение звучит *Angst haben vor* и требует датива." },
    { en: "*gerne* with a verb says that someone likes doing it.", ru: "*gerne* с глаголом значит, что человеку нравится это делать." },
    { en: "No experience, but still confident: *Trotzdem* introduces something unexpected.", ru: "Опыта нет, но он уверен в себе: *Trotzdem* вводит то, чего не ждёшь." },
    { en: "He asks whether it is necessary. The modal verb goes with the infinitive *kommen*.", ru: "Он спрашивает, обязательно ли это. Модальный глагол связан с инфинитивом *kommen*." },
    { en: "*oder* joins two possibilities, and the verb *sind* follows it directly because this is a question.", ru: "*oder* соединяет две возможности. Сразу за ним стоит глагол *sind*, потому что это вопрос." },
    { en: "The relative pronoun refers to *jemandem*. It is the subject of *hat*, so nominative: *der*.", ru: "Относительное местоимение указывает на *jemandem*. При *hat* оно подлежащее, значит номинатив: *der*." },
  ],
  extra: ["bin", "damals", "das", "für", "wann"],
};

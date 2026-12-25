import type { GapSource } from ".";

export const set3: GapSource = {
  id: "3",
  letter: `
Hallo Sofia,
du hast mich gefragt, {wie|was|wer} mir der neue Deutschkurs gefällt. Er ist wirklich gut, {obwohl|aber|trotzdem} er ziemlich anstrengend ist.
Wir sind zwölf Leute {aus|bei|nach} verschiedenen Ländern, und unsere Lehrerin erklärt alles sehr {genau|genaue|genauer}. Jeden Montag schreiben wir einen {kurzen|kurze|kurzer} Test. Letzte Woche war ich krank und {konnte|gekonnt|kann} nicht kommen. Zum Glück hat {mir|ich|mich} Paolo seine Notizen gegeben.
Nächsten Monat ist die Prüfung. Ich freue mich nicht gerade {darauf|daran|davon}, aber ich habe viel gelernt. {Wenn|Als|Ob} ich sie bestehe, mache ich eine große Party, zu {der|dem|die} du natürlich auch eingeladen bist.
Drück mir die Daumen, und melde dich mal wieder!
Viele Grüße
Darek`,
  letterWhy: [
    { en: "The question is *Wie gefällt dir der Kurs?*, so the indirect question also begins with *wie*.", ru: "Вопрос звучит *Wie gefällt dir der Kurs?*, поэтому и косвенный вопрос начинается с *wie*." },
    { en: "The verb *ist* stands at the end, so it is a subordinate clause. After *aber* and *trotzdem* it would not.", ru: "Глагол *ist* стоит в конце, это придаточное. После *aber* и *trotzdem* порядок слов другой." },
    { en: "*aus* with the dative says where someone comes from.", ru: "*aus* с дативом говорит, откуда человек." },
    { en: "It says how she explains. Such a word has no ending.", ru: "Слово говорит, как она объясняет. В такой роли окончания нет." },
    { en: "*der Test* is masculine, and *schreiben* takes the accusative: *einen kurzen Test*.", ru: "*der Test* мужского рода, а *schreiben* требует аккузатива: *einen kurzen Test*." },
    { en: "*Letzte Woche war* shows the past, so *können* is in the past too.", ru: "*Letzte Woche war* показывает прошедшее время, значит и *können* в прошедшем." },
    { en: "*geben*: the person who gets something is in the dative.", ru: "*geben*: тот, кто получает, стоит в дативе." },
    { en: "For something in the future it is *sich freuen auf*, so *darauf*.", ru: "О будущем говорят *sich freuen auf*, поэтому *darauf*." },
    { en: "It has not happened yet, it is a condition: *wenn*. *als* is only for the past.", ru: "Этого ещё не было, это условие: *wenn*. *als* бывает только о прошлом." },
    { en: "The pronoun refers to *die Party*, and *zu* takes the dative: *zu der*.", ru: "Местоимение указывает на *die Party*, а *zu* требует датива: *zu der*." },
  ],
  advert: "Umzüge Blitz\nWir packen, tragen und transportieren, in der Stadt und in ganz Deutschland. Sie bekommen Ihr Angebot in 24 Stunden, kostenlos.\nAnsprechpartner: Emre Yildiz",
  reply: `
Sehr geehrter Herr Yildiz,
{am} 15. Juni ziehe ich mit meiner Familie nach Leipzig um. Eine Bekannte hat mir {von} Ihrer Firma erzählt und war {sehr} zufrieden mit Ihrer Arbeit. {Deswegen} möchte ich Sie um ein Angebot bitten.
Unsere Wohnung hat drei Zimmer und liegt im vierten Stock. Es gibt {keinen} Aufzug, und wir haben ein schweres Klavier. Die Kartons packen wir {selbst}, wir brauchen also nur Hilfe beim Tragen und beim Transport.
Ist es möglich, {dass} Sie vorher vorbeikommen und sich alles ansehen? Ich bin jeden Tag {ab} 17 Uhr zu Hause. Bitte sagen Sie mir auch, {welche} Kosten dazukommen, {falls} der Umzug länger dauert.
Mit freundlichen Grüßen
Petra Novak`,
  replyWhy: [
    { en: "A date takes *am*.", ru: "С датой стоит *am*." },
    { en: "The verb is *erzählen von* with the dative: *von Ihrer Firma*. After *über* it would be *über Ihre Firma*.", ru: "Глагол управляет предлогом: *erzählen von* с дативом, *von Ihrer Firma*. После *über* было бы *über Ihre Firma*." },
    { en: "*sehr* makes the adjective *zufrieden* stronger.", ru: "*sehr* усиливает прилагательное *zufrieden*." },
    { en: "The friend was satisfied, and that is why she is writing.", ru: "Знакомая осталась довольна, поэтому она и пишет." },
    { en: "*es gibt* takes the accusative: *der Aufzug*, *keinen Aufzug*.", ru: "*es gibt* требует аккузатива: *der Aufzug*, *keinen Aufzug*." },
    { en: "*selbst* means without help from others.", ru: "*selbst* значит «сами, без чужой помощи»." },
    { en: "*Ist es möglich* is completed by a clause with *dass*.", ru: "*Ist es möglich* дополняет придаточное с *dass*." },
    { en: "*ab 17 Uhr* means from five o’clock on.", ru: "*ab 17 Uhr* значит «начиная с пяти часов»." },
    { en: "*welche* asks about the kind of costs and stands before the noun.", ru: "*welche* спрашивает, какие именно расходы, и стоит перед существительным." },
    { en: "*falls* introduces something that may happen.", ru: "*falls* вводит то, что может случиться." },
  ],
  extra: ["kein", "seit", "trotzdem", "über", "wie"],
};

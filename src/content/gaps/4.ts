import type { GapSource } from ".";

export const set4: GapSource = {
  id: "4",
  letter: `
Liebe Eva,
gestern {ist|hat|wird} mir etwas Lustiges passiert! {Als|Wann|Wenn} ich am Abend nach Hause kam, saß eine Katze vor meiner Tür. Sie sah hungrig aus, also habe ich {ihr|ihm|ihn} ein bisschen Futter gegeben. Danach wollte sie nicht mehr {gehen|gegangen|zu gehen}.
Ich habe {alle|allen|aller} Nachbarn gefragt, aber niemand kannte das Tier. Heute Morgen habe ich dann einen Zettel an {den|das|dem} Baum vor unserem Haus gehängt. Und stell dir vor: Schon nach einer Stunde hat eine Frau angerufen, {der|den|die} die Katze gehört! Das Tier war seit drei Tagen weg, und sie war so {glücklich|glückliche|glücklichen}, dass sie fast geweint hat.
Am Nachmittag hat sie die Katze abgeholt und mir einen {großen|großem|großer} Blumenstrauß mitgebracht. Jetzt ist es wieder ruhig in meiner Wohnung, und ich denke die ganze Zeit {an|auf|für} die Katze. Vielleicht sollte ich mir selbst eine holen. Was meinst du?
Liebe Grüße
Nadja`,
  letterWhy: [
    { en: "*passieren* forms the Perfekt with *sein*: *ist passiert*.", ru: "*passieren* образует перфект с *sein*: *ist passiert*." },
    { en: "Something that happened once in the past takes *als*.", ru: "О том, что было в прошлом один раз, говорят *als*." },
    { en: "*geben* takes the dative for the one who gets something: *die Katze*, *ihr*.", ru: "При *geben* тот, кто получает, стоит в дативе: *die Katze*, *ihr*." },
    { en: "After a modal verb like *wollte* the infinitive stands without *zu*.", ru: "После модального глагола, такого как *wollte*, инфинитив стоит без *zu*." },
    { en: "*fragen* takes the accusative: *alle Nachbarn*.", ru: "*fragen* требует аккузатива: *alle Nachbarn*." },
    { en: "*hängen an* says where to, so accusative: *der Baum*, *an den Baum*.", ru: "*hängen an* отвечает на вопрос «куда», поэтому аккузатив: *der Baum*, *an den Baum*." },
    { en: "The pronoun refers to *die Frau*, and *gehören* takes the dative for the owner: *der*.", ru: "Местоимение указывает на *die Frau*, а при *gehören* владелец стоит в дативе: *der*." },
    { en: "After *sein* the adjective has no ending.", ru: "После *sein* у прилагательного нет окончания." },
    { en: "*einen* shows a masculine accusative, so the adjective ends in *-en*.", ru: "*einen* показывает мужской род в аккузативе, поэтому у прилагательного окончание *-en*." },
    { en: "The verb is *denken an* with the accusative.", ru: "Глагол управляет предлогом: *denken an* с аккузативом." },
  ],
  advert: "Nachhilfe Plus\nMathematik, Englisch und Deutsch für die Klassen 5 bis 10. Einzeln oder in kleinen Gruppen. Die erste Stunde ist kostenlos.\nLeitung: Dr. Helga Winter",
  reply: `
Sehr geehrte Frau Dr. Winter,
mein Sohn geht in die siebte Klasse und hat große Probleme {in} Mathematik. Früher war er ein guter Schüler, aber {seitdem} er die Schule gewechselt hat, werden seine Noten immer {schlechter}. Ich kann ihm nicht helfen, {denn} ich arbeite abends. {Daher} suche ich jemanden, der ihm alles in Ruhe erklärt.
In Ihrer Anzeige steht, {dass} es Einzelstunden und kleine Gruppen gibt. Was würden Sie mir {empfehlen}? Mein Sohn ist eher ruhig und traut sich {nicht}, vor anderen Fragen zu stellen.
{Wäre} es möglich, die kostenlose Stunde schon nächste Woche zu machen? Er hat montags und mittwochs {nach} der Schule Zeit.
Vielen Dank für Ihre Antwort.
Mit freundlichen Grüßen
Olga Petrenko`,
  replyWhy: [
    { en: "For a school subject it is *Probleme in Mathematik*.", ru: "О школьном предмете говорят *Probleme in Mathematik*." },
    { en: "*seitdem* says since when it has been so. The verb *hat* stands at the end.", ru: "*seitdem* говорит, с какого времени это так. Глагол *hat* стоит в конце." },
    { en: "*immer* with a comparative means more and more: *immer schlechter*.", ru: "*immer* со сравнительной степенью значит «всё хуже и хуже»: *immer schlechter*." },
    { en: "The reason follows with normal word order, *ich arbeite*, so it is *denn*.", ru: "Дальше идёт причина с обычным порядком слов, *ich arbeite*, поэтому *denn*." },
    { en: "The sentence says what follows from the reason. *Daher* means the same as *deshalb*.", ru: "Предложение говорит, что из этого следует. *Daher* значит то же, что *deshalb*." },
    { en: "What the advert says stands in a clause with *dass*.", ru: "То, что написано в объявлении, вводит *dass*." },
    { en: "*würden* goes with an infinitive at the end, not with a participle.", ru: "*würden* требует инфинитива в конце, а не причастия." },
    { en: "*sich nicht trauen* means not to dare. *kein* stands only before a noun.", ru: "*sich nicht trauen* значит «не решаться». *kein* стоит только перед существительным." },
    { en: "*Wäre es möglich* is a polite question. It comes from *Ist es möglich?*", ru: "*Wäre es möglich* звучит вежливо. Это форма от *Ist es möglich?*" },
    { en: "*nach der Schule* means after lessons.", ru: "*nach der Schule* значит «после уроков»." },
  ],
  extra: ["am", "damit", "empfohlen", "hätte", "kein"],
};

import type { GapSource } from ".";

export const set5: GapSource = {
  id: "5",
  letter: `
Lieber Thomas,
herzlichen Dank für {deine|dein|deinen} Einladung zur Hochzeit! Ich habe mich sehr {darüber|dafür|davon} gefreut.
Natürlich komme ich gern. Leider kann ich nicht schon am Freitag da sein, {weil|denn|deshalb} ich bis 18 Uhr arbeiten muss. Aber am Samstagmorgen nehme ich den {ersten|erste|erster} Zug. {Könntest|Hättest|Wärst} du mir bitte ein Hotel in der Nähe empfehlen? Es soll nicht zu {teuer|teuren|teures} sein.
Und dann habe ich noch eine Frage: Was {wünscht|wünsche|wünschen} ihr euch zur Hochzeit? Ich könnte auch etwas auf der Gitarre spielen. Weißt du noch, wie wir früher zusammen Musik {gemacht haben|haben gemacht|machen haben}?
Kommt deine Schwester auch? Ich habe sie {seit|ab|bis} drei Jahren nicht mehr gesehen.
Das wird bestimmt {ein|eine|einen} tolles Fest!
Bis bald
Anton`,
  letterWhy: [
    { en: "*die Einladung* is feminine, and *für* takes the accusative: *für deine Einladung*.", ru: "*die Einladung* женского рода, а *für* требует аккузатива: *für deine Einladung*." },
    { en: "For something that is already there it is *sich freuen über*, so *darüber*.", ru: "О том, что уже есть, говорят *sich freuen über*, поэтому *darüber*." },
    { en: "The reason follows with the verb *muss* at the end. After *denn* it would be *ich muss*.", ru: "Дальше идёт причина, глагол *muss* стоит в конце. После *denn* было бы *ich muss*." },
    { en: "*den* shows a masculine accusative: *den ersten Zug*.", ru: "*den* показывает мужской род в аккузативе: *den ersten Zug*." },
    { en: "A polite request with an infinitive: *Könntest du empfehlen?*", ru: "Вежливая просьба с инфинитивом: *Könntest du empfehlen?*" },
    { en: "With *sein* an adjective has no ending: *Es ist teuer*.", ru: "При *sein* прилагательное стоит без окончания: *Es ist teuer*." },
    { en: "The subject is *ihr*, so the verb ends in *-t*.", ru: "Подлежащее *ihr*, поэтому глагол оканчивается на *-t*." },
    { en: "In a subordinate clause the conjugated verb *haben* comes last.", ru: "В придаточном спрягаемый глагол *haben* стоит последним." },
    { en: "*seit* with the dative: it began three years ago and is still so.", ru: "*seit* с дативом: началось три года назад и длится до сих пор." },
    { en: "*das Fest* is neuter, and after *werden* the noun is in the nominative: *ein tolles Fest*.", ru: "*das Fest* среднего рода, а после *werden* стоит номинатив: *ein tolles Fest*." },
  ],
  advert: "Restaurant Seeterrasse\nFeiern Sie mit uns! Geburtstage, Hochzeiten und Firmenfeste mit bis zu 60 Personen. Menüs ab 25 Euro.\nIhr Gastgeber: Martin Kunze",
  reply: `
Sehr geehrter Herr Kunze,
im September wird meine Mutter 70 Jahre alt, und {diesen} Geburtstag möchten wir gern bei Ihnen feiern. Wir sind {ungefähr} 35 Personen, {darunter} auch einige Kinder. Haben Sie am 12. September {noch} einen Raum frei? Wir würden gern draußen sitzen, {wenn} das Wetter schön ist.
{Wichtig} ist für uns, dass es auch Gerichte {ohne} Fleisch gibt, denn drei Gäste sind Vegetarier. Darf man eine Torte mitbringen, oder {muss} man sie bei Ihnen bestellen?
{Außerdem} möchten meine Geschwister und ich ein paar alte Fotos zeigen. {Gibt} es bei Ihnen einen Beamer?
Ich freue mich auf Ihre Antwort.
Mit freundlichen Grüßen
Daniela Costa`,
  replyWhy: [
    { en: "*feiern* takes the accusative: *der Geburtstag*, *diesen Geburtstag*.", ru: "*feiern* требует аккузатива: *der Geburtstag*, *diesen Geburtstag*." },
    { en: "*ungefähr* means about, when the number is not exact.", ru: "*ungefähr* значит «примерно», когда число неточное." },
    { en: "*darunter* means that the children are among the 35 people.", ru: "*darunter* значит «среди них»: дети входят в эти 35 человек." },
    { en: "*noch frei* asks if something is still available.", ru: "*noch frei* спрашивает, осталось ли ещё свободное место." },
    { en: "It is a condition in the future: *wenn*. *als* is only for the past.", ru: "Это условие на будущее: *wenn*. *als* бывает только о прошлом." },
    { en: "*Wichtig ist, dass* says what matters. The adjective can stand first.", ru: "*Wichtig ist, dass* говорит о том, что важно. Прилагательное может стоять первым." },
    { en: "Vegetarians eat no meat, so *ohne*.", ru: "Вегетарианцы не едят мяса, поэтому *ohne*." },
    { en: "*Darf man* asks what is allowed, *muss man* asks what is necessary.", ru: "*Darf man* спрашивает, можно ли, а *muss man*, обязательно ли." },
    { en: "*Außerdem* adds one more point. The verb comes right after it.", ru: "*Außerdem* добавляет ещё один пункт. Сразу после него стоит глагол." },
    { en: "*Gibt es* asks if something is there. It takes the accusative: *einen Beamer*.", ru: "*Gibt es* спрашивает, есть ли что-то. Дальше аккузатив: *einen Beamer*." },
  ],
  extra: ["als", "darüber", "dieser", "ist", "von"],
};

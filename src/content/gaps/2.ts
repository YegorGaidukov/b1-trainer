import type { GapSource } from ".";

export const set2: GapSource = {
  id: "2",
  letter: `
Lieber Jan,
wie geht es dir? {Letztes|Letzte|Letzten} Wochenende war ich mit meiner Schwester in Hamburg, und {davon|dafür|daran} muss ich dir unbedingt erzählen.
Wir sind am Freitag mit dem Zug {gefahren|fahren|fuhren}. Eigentlich wollten wir das Auto nehmen, aber {wegen|trotz|zwischen} des schlechten Wetters hatten wir keine Lust auf die Autobahn. Unser Hotel lag nur fünf Minuten {vom|am|zum} Hafen entfernt.
Am Samstag haben wir eine Rundfahrt mit einem Schiff gemacht. Es war viel {kälter|kalt|kälteste}, als wir gedacht hatten, {deshalb|obwohl|weil} haben wir danach in einem Café heißen Kakao getrunken.
Abends waren wir in einem Konzert. Die Karten hat uns ein Freund {geschenkt|schenken|schenkte}. Die Band, {die|den|der} dort gespielt hat, kannte ich vorher nicht, aber ich war begeistert!
Das nächste Mal musst du mitkommen. Weißt du schon, {ob|denn|weil} du im Mai Urlaub hast?
Viele Grüße
Carla`,
  letterWhy: [
    { en: "*das Wochenende* is neuter, and time without a preposition is accusative: *letztes Wochenende*.", ru: "*das Wochenende* среднего рода, а время без предлога стоит в аккузативе: *letztes Wochenende*." },
    { en: "The verb is *erzählen von*, so the thing it is about becomes *davon*.", ru: "Глагол управляет предлогом: *erzählen von*, поэтому «об этом» будет *davon*." },
    { en: "*sind* and a participle form the Perfekt: *wir sind gefahren*.", ru: "*sind* и причастие образуют перфект: *wir sind gefahren*." },
    { en: "The bad weather is the reason: *wegen* with the genitive. *trotz* would mean the opposite.", ru: "Плохая погода была причиной: *wegen* с генитивом. *trotz* значило бы обратное." },
    { en: "The expression is *entfernt von* with the dative: *von dem Hafen*, short *vom*.", ru: "Выражение звучит *entfernt von* и требует датива: *von dem Hafen*, коротко *vom*." },
    { en: "*als* after it shows a comparison, so the comparative is needed.", ru: "Дальше стоит *als*, это сравнение, поэтому нужна сравнительная степень." },
    { en: "The verb *haben* follows directly. That is right after *deshalb*. After *weil* and *obwohl* it would stand at the end.", ru: "Сразу дальше стоит глагол *haben*, так бывает после *deshalb*. После *weil* и *obwohl* он стоял бы в конце." },
    { en: "*hat* and a participle form the Perfekt: *hat geschenkt*.", ru: "*hat* и причастие образуют перфект: *hat geschenkt*." },
    { en: "The relative pronoun refers to *die Band* and is the subject of *gespielt hat*.", ru: "Относительное местоимение указывает на *die Band* и служит подлежащим при *gespielt hat*." },
    { en: "An indirect question that can be answered with yes or no begins with *ob*.", ru: "Косвенный вопрос, на который можно ответить «да» или «нет», начинается с *ob*." },
  ],
  advert: "Fahrradwerkstatt Kette & Co.\nGebrauchte Fahrräder ab 80 Euro, schnelle Reparaturen, faire Preise. Jeden Samstag: Reparaturkurs für Anfänger.\nFragen an: Bernd Albers",
  reply: `
Sehr geehrter Herr Albers,
vor drei Wochen habe ich in Ihrer Werkstatt ein gebrauchtes Fahrrad gekauft. Am Anfang war ich sehr zufrieden {damit}, {aber} jetzt gibt es ein Problem: {Immer} wenn ich bremse, macht das Rad ein lautes Geräusch.
Ich habe {schon} zweimal versucht, die Bremsen selbst zu reparieren. Das hat {leider} nicht funktioniert, {weil} mir das richtige Werkzeug fehlt.
{Könnten} Sie sich das Rad bitte einmal ansehen? Ich brauche es jeden Tag, {um} zur Arbeit zu kommen. Am liebsten würde ich es am Freitag bringen und am Samstag wieder {abholen}.
Außerdem interessiere ich mich für den Reparaturkurs. Wie {lange} dauert er, und was kostet er?
Mit freundlichen Grüßen
Ines Moreau`,
  replyWhy: [
    { en: "The expression is *zufrieden mit*, so for the bicycle it is *damit*.", ru: "Выражение звучит *zufrieden mit*, поэтому о велосипеде говорят *damit*." },
    { en: "First satisfied, now a problem: a contrast.", ru: "Сначала была довольна, теперь проблема: противопоставление." },
    { en: "*Immer wenn* means every time that something happens.", ru: "*Immer wenn* значит «каждый раз, когда»." },
    { en: "*schon zweimal* says that it has happened twice up to now.", ru: "*schon zweimal* значит, что это было уже два раза." },
    { en: "*leider* says that the writer is sorry about it.", ru: "*leider* показывает, что пишущему жаль." },
    { en: "The reason follows, with the verb *fehlt* at the end.", ru: "Дальше идёт причина, глагол *fehlt* стоит в конце." },
    { en: "*Könnten Sie* with an infinitive is a polite request.", ru: "*Könnten Sie* с инфинитивом выражает вежливую просьбу." },
    { en: "*um* with *zu* and an infinitive says what something is for.", ru: "*um* с *zu* и инфинитивом говорит, для чего это нужно." },
    { en: "*würde* goes with an infinitive at the end, not with a participle.", ru: "*würde* требует инфинитива в конце, а не причастия." },
    { en: "*Wie lange* asks about the time something takes.", ru: "*Wie lange* спрашивает о том, сколько времени это длится." },
  ],
  extra: ["abgeholt", "darauf", "hätten", "sondern", "viel"],
};

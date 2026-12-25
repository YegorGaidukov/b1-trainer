import type { GapSource } from ".";

export const set6: GapSource = {
  id: "6",
  letter: `
Hallo Lukas,
weißt du schon das Neueste? Ich {habe|bin|werde} mein Auto verkauft! Zuerst war ich nicht sicher, {ob|als|damit} das eine gute Idee ist. Aber Benzin ist heute viel {teurer|teuer|teuerste} als früher, und einen Parkplatz habe ich in {meiner|meine|meinem} Straße fast nie gefunden.
Jetzt fahre ich jeden Morgen {mit|bei|von} dem Fahrrad zur Arbeit. Das ist gesund und macht sogar Spaß. Für große Einkäufe leihe ich mir das Auto von meinem Nachbarn, {der|dem|des} es nur am Wochenende braucht. Und {wenn|als|wann} es stark regnet, nehme ich den Bus.
Am Anfang haben meine Kollegen über {mich|ich|mir} gelacht. Aber jetzt wollen zwei von ihnen es auch {versuchen|versucht|zu versuchen}!
Und du? Fährst du immer noch mit deinem {alten|alter|altes} Auto?
Viele Grüße
Marek`,
  letterWhy: [
    { en: "*verkaufen* forms the Perfekt with *haben*: *habe verkauft*.", ru: "*verkaufen* образует перфект с *haben*: *habe verkauft*." },
    { en: "*nicht sicher* leaves a question open, so the clause begins with *ob*.", ru: "*nicht sicher* оставляет вопрос открытым, поэтому придаточное начинается с *ob*." },
    { en: "*als* after it shows a comparison, so the comparative is needed.", ru: "Дальше стоит *als*, это сравнение, поэтому нужна сравнительная степень." },
    { en: "*in* says where here, so dative: *die Straße*, *in meiner Straße*.", ru: "*in* здесь отвечает на вопрос «где», поэтому датив: *die Straße*, *in meiner Straße*." },
    { en: "The means of transport takes *mit* and the dative: *mit dem Fahrrad*.", ru: "Транспорт стоит с *mit* и дативом: *mit dem Fahrrad*." },
    { en: "The pronoun refers to the neighbour, *der Nachbar*, and is the subject of *braucht*.", ru: "Местоимение указывает на соседа, *der Nachbar*, и служит подлежащим при *braucht*." },
    { en: "It happens again and again, so *wenn*. *als* is for one time in the past, *wann* asks for a time.", ru: "Это бывает снова и снова, поэтому *wenn*. *als* говорит об одном случае в прошлом, *wann* спрашивает о времени." },
    { en: "The verb is *lachen über* with the accusative: *über mich*.", ru: "Глагол управляет предлогом: *lachen über* с аккузативом, *über mich*." },
    { en: "After a modal verb like *wollen* the infinitive stands without *zu*.", ru: "После модального глагола, такого как *wollen*, инфинитив стоит без *zu*." },
    { en: "*mit* takes the dative, and after *deinem* the adjective ends in *-en*.", ru: "*mit* требует датива, а после *deinem* у прилагательного окончание *-en*." },
  ],
  advert: "Buchhandlung Seitenweise\nWir suchen eine Aushilfe für den Samstag. Sie lesen gern und haben Freude am Kontakt mit Kunden? Dann schreiben Sie uns!\nJutta Brandt",
  reply: `
Sehr geehrte Frau Brandt,
Sie suchen eine Aushilfe für den Samstag, und ich möchte mich {um} diese Stelle bewerben.
{Vormittags} besuche ich einen Deutschkurs, der nur von Montag {bis} Freitag stattfindet. In meiner Heimat habe ich {als} Verkäuferin gearbeitet, {zuerst} in einem Supermarkt und dann zwei Jahre in einem Geschäft für Schreibwaren. Der Kontakt mit Kunden hat {mir} sehr gefallen. Ich lese sehr gern, {besonders} Krimis und Romane.
Mein Deutsch ist {zwar} noch nicht perfekt, aber ich lerne schnell. Am Samstag {könnte} ich den ganzen Tag arbeiten.
Gern komme ich zu einem Gespräch vorbei, {damit} Sie mich kennenlernen können.
Mit freundlichen Grüßen
Leila Haddad`,
  replyWhy: [
    { en: "The verb is *sich bewerben um* with the accusative.", ru: "Глагол управляет предлогом: *sich bewerben um* с аккузативом." },
    { en: "*Vormittags* means every morning, at the time of the course.", ru: "*Vormittags* значит «по утрам»: в это время идёт курс." },
    { en: "*von* and *bis* give the beginning and the end.", ru: "*von* и *bis* называют начало и конец." },
    { en: "A job takes *als*: *als Verkäuferin arbeiten*. *wie* is for a comparison.", ru: "О профессии говорят *als*: *als Verkäuferin arbeiten*. *wie* нужно для сравнения." },
    { en: "*zuerst* and *dann* put two things in order.", ru: "*zuerst* и *dann* говорят, что было сначала, а что потом." },
    { en: "*gefallen* takes the dative for the person: *mir*.", ru: "При *gefallen* человек стоит в дативе: *mir*." },
    { en: "*besonders* picks out what she likes most.", ru: "*besonders* выделяет то, что она любит больше всего." },
    { en: "*zwar* and *aber* belong together: one thing is true, but the other counts more.", ru: "*zwar* и *aber* работают в паре: одно верно, но второе важнее." },
    { en: "*könnte* with an infinitive is a polite offer.", ru: "*könnte* с инфинитивом выражает вежливое предложение." },
    { en: "*damit* gives the goal, with the verb at the end.", ru: "*damit* говорит о цели, глагол стоит в конце." },
  ],
  extra: ["hätte", "mich", "obwohl", "wie", "zwischen"],
};

export interface WritingTask { id: string; title: string; register: "informal" | "semi-formal"; themes: string[]; situation: string; incoming: string; points: [string, string, string, string]; model: string }

export const TASKS: WritingTask[] = [
  {
    id: "besuch", title: "Ein Besuch am Wochenende", register: "informal", themes: ["Travel and transport", "Media and free time", "Food, weather and daily life"],
    situation: "Eine Freundin hat Ihnen geschrieben. Antworten Sie ihr und schreiben Sie etwas zu allen vier Punkten.",
    incoming: "Hallo,\nendlich habe ich wieder Zeit! Ich würde dich gern am übernächsten Wochenende besuchen und deine Stadt kennenlernen. Passt dir das? Wie komme ich am besten zu dir, und was können wir zusammen machen? Soll ich etwas mitbringen?\nLiebe Grüße\nMaria",
    points: ["Wie finden Sie Marias Idee?", "Wie kommt sie am besten zu Ihnen?", "Was möchten Sie zusammen machen?", "Was soll sie mitbringen?"],
    model: "Liebe Maria,\n\nvielen Dank für deine E-Mail! Ich freue mich sehr, dass du mich besuchen möchtest. Das übernächste Wochenende passt mir gut, weil ich dann nicht arbeiten muss.\n\nAm besten kommst du mit dem Zug. Die Fahrt dauert nicht lange, und ich kann dich am Bahnhof abholen. Schreib mir bitte, wann du ankommst.\n\nAm Samstag könnten wir zuerst die Altstadt ansehen und danach in ein Museum gehen. Wenn das Wetter schön ist, machen wir am Sonntag einen Ausflug in den Park. Abends möchte ich für uns kochen.\n\nDu musst nicht viel mitbringen. Pack aber bequeme Schuhe ein, denn wir werden viel laufen. Vielleicht kannst du auch ein paar Fotos von unserer letzten Reise mitbringen.\n\nBis bald und liebe Grüße\nAlex",
  },
  {
    id: "kurs", title: "Fragen zu einem Kochkurs", register: "semi-formal", themes: ["Learning", "Shopping and money", "Food, weather and daily life"],
    situation: "Sie haben im Internet eine Anzeige gelesen. Schreiben Sie an die Kochschule und schreiben Sie etwas zu allen vier Punkten.",
    incoming: "Kochschule Löffel\nKochen lernen in kleinen Gruppen! Kurse am Abend und am Wochenende, auch für Anfänger. Italienisch, indisch, vegetarisch.\nFragen? Schreiben Sie uns, wir helfen gern.\nIhre Sabine Vogt",
    points: ["Warum schreiben Sie?", "Welcher Kurs interessiert Sie und warum?", "Wann haben Sie Zeit?", "Fragen Sie nach dem Preis und der Anmeldung."],
    model: "Sehr geehrte Frau Vogt,\n\nich habe Ihre Anzeige im Internet gelesen und interessiere mich für einen Kochkurs. Deshalb schreibe ich Ihnen.\n\nBesonders gut gefällt mir der vegetarische Kurs. Seit einem Jahr esse ich kein Fleisch mehr, aber ich koche immer die gleichen Gerichte. Ich möchte gern etwas Neues lernen. Leider habe ich noch nicht viel Erfahrung. Ist der Kurs trotzdem für mich geeignet?\n\nUnter der Woche arbeite ich bis 18 Uhr. Ich könnte also am Abend ab 19 Uhr oder am Samstag kommen.\n\nKönnten Sie mir bitte sagen, wie viel der Kurs kostet und ob die Lebensmittel im Preis enthalten sind? Außerdem möchte ich wissen, wie ich mich anmelden kann.\n\nVielen Dank im Voraus für Ihre Antwort.\n\nMit freundlichen Grüßen\nAlex Berger",
  },
  {
    id: "umzug", title: "Die neue Wohnung", register: "informal", themes: ["Home", "People and feelings"],
    situation: "Ein Freund hat Ihnen geschrieben. Antworten Sie ihm und schreiben Sie etwas zu allen vier Punkten.",
    incoming: "Hi,\nich habe gehört, dass du umgezogen bist! Erzähl doch mal: Wie ist die neue Wohnung? Und warum wolltest du aus der alten raus? Hast du schon Nachbarn kennengelernt? Ich möchte die Wohnung gern bald sehen.\nViele Grüße\nJonas",
    points: ["Warum sind Sie umgezogen?", "Beschreiben Sie die neue Wohnung.", "Wie sind die Nachbarn?", "Laden Sie Jonas ein."],
    model: "Hallo Jonas,\n\ndanke für deine Nachricht! Ja, das stimmt, seit zwei Wochen wohne ich in einer neuen Wohnung. Die alte war zu klein, und außerdem war die Straße sehr laut. Ich konnte nachts oft nicht schlafen.\n\nDie neue Wohnung liegt im dritten Stock und hat zwei helle Zimmer, eine große Küche und sogar einen Balkon. Leider gibt es keinen Aufzug, deshalb war der Umzug ziemlich anstrengend.\n\nMeine Nachbarn sind sehr freundlich. Eine ältere Frau, die unter mir wohnt, hat mir am ersten Tag einen Kuchen gebracht. Darüber habe ich mich sehr gefreut.\n\nMöchtest du mich am nächsten Samstag besuchen? Ich mache eine kleine Party und würde mich freuen, wenn du kommst. Sag mir bitte bis Donnerstag Bescheid.\n\nViele Grüße\nAlex",
  },
  {
    id: "lieferung", title: "Das falsche Paket", register: "semi-formal", themes: ["Shopping and money", "Offices and services"],
    situation: "Sie haben online eine Lampe bestellt, aber etwas anderes bekommen. Der Kundenservice bittet Sie um Informationen. Schreiben Sie etwas zu allen vier Punkten.",
    incoming: "Guten Tag,\nSie haben uns angerufen, weil es ein Problem mit Ihrer Bestellung gibt. Bitte beschreiben Sie das Problem noch einmal schriftlich, damit wir Ihnen schnell helfen können.\nMit freundlichen Grüßen\nTim Kranz, Kundenservice Lichthaus",
    points: ["Was haben Sie wann bestellt?", "Was ist das Problem?", "Was soll die Firma tun?", "Wann und wie sind Sie erreichbar?"],
    model: "Sehr geehrter Herr Kranz,\n\nvielen Dank für Ihre schnelle Antwort. Am 3. Mai habe ich in Ihrem Online-Shop eine weiße Tischlampe für 49 Euro bestellt.\n\nGestern ist das Paket endlich angekommen, aber leider war es die falsche Lampe. Statt der weißen Tischlampe habe ich eine schwarze Wandlampe bekommen. Außerdem ist das Glas kaputt. Darüber habe ich mich sehr geärgert, weil die Lampe ein Geschenk sein sollte.\n\nIch möchte Sie bitten, mir so schnell wie möglich die richtige Lampe zu schicken. Falls das nicht möglich ist, hätte ich gern mein Geld zurück. Könnten Sie mir auch sagen, wie ich die falsche Lampe zurückschicken kann?\n\nSie können mich jeden Tag ab 17 Uhr telefonisch erreichen oder mir eine E-Mail schreiben.\n\nMit freundlichen Grüßen\nAlex Berger",
  },
  {
    id: "sport", title: "Zusammen Sport machen", register: "informal", themes: ["Health", "Media and free time"],
    situation: "Eine Kollegin hat Ihnen geschrieben. Antworten Sie ihr und schreiben Sie etwas zu allen vier Punkten.",
    incoming: "Hallo,\nich sitze den ganzen Tag im Büro und möchte mich endlich mehr bewegen. Allein macht mir das aber keinen Spaß. Hast du Lust, mit mir Sport zu machen? Welchen Sport magst du, und wann hättest du Zeit?\nLiebe Grüße\nLena",
    points: ["Wie finden Sie Lenas Vorschlag?", "Welche Erfahrungen haben Sie mit Sport?", "Was möchten Sie zusammen machen?", "Wann und wo können Sie sich treffen?"],
    model: "Hallo Lena,\n\ndas ist eine tolle Idee! Ich habe große Lust, mit dir Sport zu machen, weil ich mich auch zu wenig bewege.\n\nFrüher habe ich in einem Verein Volleyball gespielt. Das hat mir viel Spaß gemacht, aber dann hatte ich keine Zeit mehr. Seit einem Jahr mache ich fast gar keinen Sport, und das merke ich auch.\n\nWollen wir zusammen schwimmen gehen? Schwimmen ist gut für den Rücken, und man kann langsam anfangen. Wenn dir das nicht gefällt, könnten wir auch im Park laufen. Das kostet nichts.\n\nIch habe am Dienstag und am Donnerstag nach der Arbeit Zeit. Wir könnten uns um 18 Uhr vor dem Schwimmbad treffen. Passt dir das?\n\nIch freue mich auf deine Antwort.\n\nLiebe Grüße\nAlex",
  },
  {
    id: "termin", title: "Ein Termin, der nicht passt", register: "semi-formal", themes: ["Learning", "Offices and services", "Work"],
    situation: "Ihre Sprachschule hat Ihnen geschrieben. Antworten Sie und schreiben Sie etwas zu allen vier Punkten.",
    incoming: "Guten Tag,\nwir möchten mit Ihnen über Ihren nächsten Deutschkurs sprechen und schlagen Ihnen einen Beratungstermin am Mittwoch um 10 Uhr vor. Bitte geben Sie uns kurz Bescheid, ob Ihnen der Termin passt.\nMit freundlichen Grüßen\nKarin Schulte",
    points: ["Warum können Sie nicht kommen?", "Schlagen Sie einen anderen Termin vor.", "Was möchten Sie in der Beratung besprechen?", "Fragen Sie, welche Unterlagen Sie mitbringen sollen."],
    model: "Sehr geehrte Frau Schulte,\n\nvielen Dank für Ihre E-Mail und den Terminvorschlag. Leider kann ich am Mittwoch um 10 Uhr nicht kommen, weil ich an diesem Tag bis 14 Uhr arbeiten muss. Das tut mir leid.\n\nWäre es möglich, den Termin zu verschieben? Am Donnerstag hätte ich den ganzen Vormittag Zeit. Ich könnte aber auch am Freitag ab 15 Uhr kommen.\n\nIn der Beratung möchte ich gern über mein Niveau sprechen. Ich habe schon einen Kurs besucht, aber ich bin nicht sicher, welcher Kurs jetzt der richtige für mich ist. Außerdem interessiere ich mich für einen Kurs, der mich auf die Prüfung vorbereitet.\n\nKönnten Sie mir bitte sagen, welche Unterlagen ich mitbringen soll? Brauchen Sie zum Beispiel das Zeugnis von meinem letzten Kurs?\n\nVielen Dank für Ihr Verständnis.\n\nMit freundlichen Grüßen\nAlex Berger",
  },
];

import type { ListeningSource } from ".";

export const set3: ListeningSource = {
  id: "3",
  question: "Wie machen Sie am liebsten Urlaub?",
  people: [
    { who: "renate", says: "Die Frau möchte im Urlaub gern einmal etwas Neues sehen.", right: false,
      text: "Mein Mann und ich fahren seit dreißig Jahren an die Ostsee, immer in dasselbe kleine Hotel. Unsere Kinder lachen schon darüber. Sie meinen, wir müssen auch mal etwas Neues sehen. Aber warum denn? Wir kennen dort die Leute, wir kennen jeden Weg, und das Frühstück ist wunderbar. Im Urlaub möchte ich mich ausruhen und nicht mit einem Stadtplan herumlaufen.",
      why: { en: "Her children say so. She herself asks *Aber warum denn?* and goes to the same hotel every year.", ru: "Так говорят дети. Сама она спрашивает *Aber warum denn?* и каждый год едет в тот же отель." } },
    { who: "jonas", says: "Der Mann macht mit seiner Familie Urlaub im Hotel.", right: false,
      text: "Früher bin ich viel geflogen, nach Asien, nach Amerika, überallhin. Das hatte mit meinem Beruf zu tun. Heute haben wir drei Kinder, und da ist ein Flug einfach zu teuer. Deshalb packen wir im Sommer das Zelt ins Auto und fahren an einen See in Bayern. Die Kinder finden das viel besser als jedes Hotel, und ich muss sagen, mir gefällt es auch.",
      why: { en: "They take *das Zelt* and go to a lake. The children like it *viel besser als jedes Hotel*.", ru: "Они берут *das Zelt* и едут на озеро. Детям это нравится *viel besser als jedes Hotel*." } },
    { who: "sabine", says: "Die Frau hat im Sommer keinen Urlaub.", right: true,
      text: "Ich arbeite in einem Hotel an der Nordsee, und im Sommer haben wir natürlich am meisten zu tun. Da kann ich nicht einfach zwei Wochen wegfahren. Mein Urlaub ist immer im November. Dann ist es hier grau und leer, und ich fliege nach Spanien, in die Sonne. Die Hotels sind dann auch viel billiger. Meine Freunde sind manchmal sogar ein bisschen neidisch.",
      why: { en: "Summer is her busiest time. *Mein Urlaub ist immer im November*.", ru: "Летом у неё больше всего работы. *Mein Urlaub ist immer im November*." } },
    { who: "tom", says: "Der Mann bleibt dieses Jahr im Urlaub zu Hause.", right: true,
      text: "Früher sind wir im Urlaub immer weit gefahren, und ehrlich gesagt war ich danach müder als vorher. Koffer packen, Stau, volle Strände. Letzten Sommer haben wir es dann anders gemacht. Wir haben lange geschlafen, sind ins Freibad gegangen und haben abends auf unserem Balkon gegessen. Das war der schönste Urlaub seit Langem. Dieses Jahr machen wir das wieder so.",
      why: { en: "Last summer they stayed at home, with meals *auf unserem Balkon*. And now: *Dieses Jahr machen wir das wieder so*.", ru: "Прошлым летом они остались дома и ужинали *auf unserem Balkon*. И теперь: *Dieses Jahr machen wir das wieder so*." } },
    { who: "lena", says: "Die Frau reist am liebsten allein.", right: false,
      text: "Ich bin letztes Jahr zum ersten Mal allein gereist, drei Wochen mit dem Zug durch Italien. Das wollte ich unbedingt einmal ausprobieren. Man lernt schnell Leute kennen, das stimmt. Aber abends im Restaurant habe ich meine Freundinnen doch sehr vermisst. Diesen Sommer fahren wir wieder zu viert weg, so wie früher. Zusammen macht es mir einfach mehr Spaß.",
      why: { en: "She tried it once. Her last sentence decides: *Zusammen macht es mir einfach mehr Spaß*.", ru: "Она попробовала один раз. Всё решает последнее предложение: *Zusammen macht es mir einfach mehr Spaß*." } },
  ],
  talk: {
    about: "Lena und Felix haben zusammen studiert. Sie treffen sich zufällig im Zug.",
    names: { lena: "Lena", felix: "Felix" },
    lines: `
lena: Felix? Das gibt es ja nicht! Wir haben uns bestimmt seit zwei Jahren nicht mehr gesehen. Ist der Platz neben dir noch frei?
felix: Lena, wie schön! Ja, setz dich doch. Ich fahre nach Leipzig, dort habe ich heute Nachmittag ein Vorstellungsgespräch.
lena: Ein Vorstellungsgespräch? Ich habe gehört, dass du mit deiner Stelle in Erfurt so zufrieden bist.
felix: Das bin ich eigentlich auch. Die Arbeit ist interessant, und mein Chef ist wirklich fair. Aber meine Freundin wohnt in Leipzig, und wir wollen endlich zusammenziehen.
lena: Das kann ich gut verstehen. Habt ihr denn schon eine Wohnung gefunden? In Leipzig soll das ja ziemlich schwierig sein.
felix: Wir hatten Glück. Eine Kollegin von meiner Freundin zieht im März aus, und wir können ihre Wohnung übernehmen. Drei Zimmer, nicht weit vom Zentrum.
lena: Das klingt perfekt. Dann hoffe ich, dass heute alles gut geht. Bist du sehr nervös?
felix: Ein bisschen schon. Ich habe gestern bis Mitternacht geübt, und meine Freundin hat mir am Telefon Fragen gestellt. Und du? Wohin fährst du denn?
lena: Ich fahre auch nach Leipzig, zu meiner Großmutter. Sie wird morgen neunzig, und die ganze Familie kommt zusammen. Sogar mein Bruder kommt extra aus Kanada.
felix: Neunzig Jahre, das ist wirklich toll. Geht es ihr denn noch gut?
lena: Ja, sehr gut. Sie wohnt noch allein in ihrem Haus und arbeitet jeden Tag im Garten. Nur hören kann sie nicht mehr so gut.
felix: Das freut mich. Und was machst du jetzt beruflich? Nach dem Studium wolltest du doch Lehrerin werden.
lena: Das bin ich auch geworden. Aber ich unterrichte Erwachsene, und zwar Deutsch in einer Sprachschule. Das macht mir viel mehr Spaß als die Arbeit mit Kindern.
felix: Das passt gut zu dir. Und hast du noch Zeit für deine Musik? Du hast doch früher in einer Band gesungen.
lena: Die Band gibt es leider nicht mehr, weil zwei von uns weggezogen sind. Aber seit dem Herbst singe ich in einem Chor. Wir proben jeden Mittwochabend.
felix: Schön, dass du ein Hobby hast. Ich bin ja früher dreimal in der Woche gelaufen. Aber jetzt habe ich Probleme mit dem Knie, und der Arzt sagt, ich soll lieber schwimmen.
lena: Dann mach das doch! Bei Leipzig gibt es so viele schöne Seen. Da könnt ihr im Sommer jeden Abend ins Wasser gehen.
felix: Stimmt, daran habe ich noch gar nicht gedacht. Sag mal, hast du heute Abend schon etwas vor? Du könntest meine Freundin kennenlernen.
lena: Heute Abend geht es leider nicht, da essen wir alle zusammen bei meiner Tante. Aber am Sonntag fahre ich erst um sechs Uhr zurück. Wollen wir mittags etwas essen?
felix: Sehr gern, am Sonntag haben wir Zeit. Ich kenne ein gutes Restaurant am Bahnhof, da kannst du deinen Koffer gleich mitbringen.
lena: Das machen wir so. Dann gib mir bitte noch deine neue Telefonnummer, ich habe nur die alte.
felix: Die alte stimmt noch. Aber schreib mir lieber eine Nachricht, denn beim Gespräch mache ich das Handy natürlich aus.
lena: Das mache ich. Oh, wir sind gleich da. Viel Glück für heute Nachmittag, und erzähl mir am Sonntag, wie es war!`,
    items: [
      { line: 2, says: "Felix möchte die Arbeitsstelle wechseln.", right: true, why: { en: "He is on his way to an interview: *heute Nachmittag ein Vorstellungsgespräch*.", ru: "Он едет на собеседование: *heute Nachmittag ein Vorstellungsgespräch*." } },
      { line: 4, says: "Felix ist mit seiner Arbeit in Erfurt unzufrieden.", right: false, why: { en: "The work is interesting and the boss is fair. He wants to move because of his girlfriend: *wir wollen endlich zusammenziehen*.", ru: "Работа интересная, начальник справедливый. Переехать он хочет из-за девушки: *wir wollen endlich zusammenziehen*." } },
      { line: 6, says: "Felix und seine Freundin suchen noch eine Wohnung.", right: false, why: { en: "They were lucky: *wir können ihre Wohnung übernehmen*.", ru: "Им повезло: *wir können ihre Wohnung übernehmen*." } },
      { line: 9, says: "Lena fährt zu einem Familienfest.", right: true, why: { en: "Her grandmother turns ninety, and *die ganze Familie kommt zusammen*.", ru: "Бабушке исполняется девяносто, и *die ganze Familie kommt zusammen*." } },
      { line: 11, says: "Lenas Großmutter braucht im Haus viel Hilfe.", right: false, why: { en: "She lives alone and works in the garden every day. Only her hearing is worse: *Nur hören kann sie nicht mehr so gut*.", ru: "Она живёт одна и каждый день работает в саду. Хуже стал только слух: *Nur hören kann sie nicht mehr so gut*." } },
      { line: 13, says: "Lena unterrichtet lieber Erwachsene als Kinder.", right: true, why: { en: "Teaching adults is *viel mehr Spaß als die Arbeit mit Kindern*.", ru: "Учить взрослых для неё *viel mehr Spaß als die Arbeit mit Kindern*." } },
      { line: 15, says: "Lena singt auch heute noch mit anderen zusammen.", right: true, why: { en: "The band no longer exists, but *seit dem Herbst singe ich in einem Chor*.", ru: "Группы больше нет, но *seit dem Herbst singe ich in einem Chor*." } },
      { line: 16, says: "Felix geht dreimal in der Woche laufen.", right: false, why: { en: "That was *früher*. Now his knee hurts, and he should swim: *ich soll lieber schwimmen*.", ru: "Это было *früher*. Теперь болит колено, и врач советует другое: *ich soll lieber schwimmen*." } },
      { line: 20, says: "Lena und Felix wollen am Sonntag zusammen essen.", right: true, why: { en: "This evening she cannot, but on Sunday they both can: *am Sonntag haben wir Zeit*.", ru: "Сегодня вечером она не может, а в воскресенье могут оба: *am Sonntag haben wir Zeit*." } },
      { line: 22, says: "Felix hat jetzt eine andere Telefonnummer.", right: false, why: { en: "Lena thinks so, but *Die alte stimmt noch*.", ru: "Так думает Лена, но *Die alte stimmt noch*." } },
    ],
  },
  calls: [
    { who: "service", at: "phone", says: "Sie warten auf den Techniker. Er kommt heute später als geplant.", right: true,
      text: "Guten Tag, hier ist der Kundendienst der Firma Krüger. Unser Techniker wollte heute zwischen zehn und zwölf Uhr zu Ihnen kommen und Ihre Waschmaschine reparieren. Leider dauert seine Arbeit bei einem anderen Kunden länger. Er kann deshalb erst gegen fünfzehn Uhr bei Ihnen sein. Wenn Ihnen das nicht passt, rufen Sie uns bitte bis zwölf Uhr zurück. Dann machen wir einen neuen Termin für morgen. Vielen Dank für Ihr Verständnis.",
      why: { en: "He wanted to come between ten and twelve. Now it is *erst gegen fünfzehn Uhr*. Tomorrow is only for those whom this does not suit.", ru: "Он хотел прийти между десятью и двенадцатью. Теперь *erst gegen fünfzehn Uhr*. Завтра только для тех, кому это не подходит." } },
    { who: "bahn", at: "hall", says: "Sie fliegen nach Wien. Sie müssen für einen großen Rucksack extra bezahlen.", right: false,
      text: "Sehr geehrte Damen und Herren, eine Information für alle Fluggäste nach Wien. Ihr Flug startet heute nicht von Ausgang B zwölf, sondern von Ausgang C vier. Bitte gehen Sie jetzt dorthin. Der Weg dauert ungefähr zehn Minuten. Um sechzehn Uhr zwanzig können Sie einsteigen. Das Flugzeug ist heute sehr voll. Wenn Sie einen großen Rucksack haben, geben Sie ihn bitte am Ausgang ab. Das ist für Sie kostenlos. Vielen Dank.",
      why: { en: "You hand it in at the gate, and that is *für Sie kostenlos*.", ru: "Его нужно сдать у выхода на посадку, и это *für Sie kostenlos*." } },
    { who: "wetter", says: "Sie wohnen im Norden. Morgen schneit es bei Ihnen.", right: false,
      text: "Und nun das Wetter für morgen. In der Nacht fällt im Süden und in den Bergen Schnee, und die Straßen können am Morgen sehr glatt sein. Fahren Sie dort bitte langsam, und nehmen Sie sich mehr Zeit. Im Westen und im Norden bleibt es trocken, aber es weht ein starker Wind. Die Temperaturen liegen morgen zwischen null und fünf Grad. Ab Donnerstag wird es überall wärmer, und dann scheint auch wieder häufiger die Sonne.",
      why: { en: "The snow falls in the south. *Im Westen und im Norden bleibt es trocken*.", ru: "Снег идёт на юге. *Im Westen und im Norden bleibt es trocken*." } },
    { who: "radio", says: "Sie haben Karten für das Konzert heute Abend. Sie können sie an einem anderen Tag benutzen.", right: true,
      text: "Sie hören Radio Mitte mit den Veranstaltungen für heute. Im Theater am Markt gibt es heute Abend leider kein Konzert, denn die Sängerin ist krank. Ihre Karten gelten auch am siebten Mai. Eine schöne Idee für den Nachmittag haben wir aber noch. Im Museum am Fluss beginnt um fünfzehn Uhr eine Führung für Familien. Kinder bis zwölf Jahre bezahlen nichts, Erwachsene fünf Euro. Sie müssen sich vorher nicht anmelden. Kommen Sie einfach zur Kasse.",
      why: { en: "The singer is ill, but the tickets stay valid: *Ihre Karten gelten auch am siebten Mai*.", ru: "Певица заболела, но билеты не пропадут: *Ihre Karten gelten auch am siebten Mai*." } },
    { who: "praxis", at: "phone", says: "Sie bekommen einen Platz im Computerkurs am Montag.", right: false,
      text: "Guten Tag, hier ist die Volkshochschule. Sie haben sich für den Computerkurs am Montagabend angemeldet. Dieser Kurs ist leider schon voll. Wir haben aber noch Plätze im Kurs am Donnerstag, von achtzehn bis zwanzig Uhr. Der Preis und der Lehrer sind gleich. Wenn Sie am Donnerstag kommen möchten, sagen Sie uns bitte bis Dienstag Bescheid. Sonst bekommt den Platz jemand anders. Bezahlen müssen Sie erst am ersten Kurstag. Auf Wiederhören.",
      why: { en: "The Monday course is *leider schon voll*. There is a place only on Thursday.", ru: "Курс в понедельник *leider schon voll*. Место есть только в четверг." } },
  ],
};

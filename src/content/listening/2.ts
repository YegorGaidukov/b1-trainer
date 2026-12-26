import type { ListeningSource } from ".";

export const set2: ListeningSource = {
  id: "2",
  question: "Kochen Sie gern?",
  people: [
    { who: "felix", says: "Der Mann kocht jeden Abend für die anderen.", right: false,
      text: "Früher konnte ich nicht einmal Nudeln kochen, ehrlich. Dann bin ich in eine Wohngemeinschaft gezogen, und dort kocht jeden Abend jemand anders. Da musste ich es eben lernen. Am Anfang hat es den anderen bestimmt nicht geschmeckt, aber sie waren sehr höflich. Heute freue ich mich auf den Dienstag, denn dienstags bin ich dran. Und an den anderen Tagen setze ich mich einfach an den Tisch.",
      why: { en: "Somebody else cooks every evening. His day is Tuesday: *dienstags bin ich dran*.", ru: "Каждый вечер готовит кто-то другой. Его день вторник: *dienstags bin ich dran*." } },
    { who: "helga", says: "Die Frau isst mittags meistens nicht zu Hause.", right: true,
      text: "Ich habe mein ganzes Leben lang gekocht, erst für fünf Kinder, dann für meinen Mann und mich. Jetzt bin ich allein, und für eine Person macht es mir keinen Spaß. Deshalb esse ich mittags im Seniorenzentrum um die Ecke. Das ist nicht teuer, und vor allem sitze ich dort mit anderen Leuten zusammen. Nur sonntags koche ich noch, wenn meine Enkel zu Besuch kommen.",
      why: { en: "She eats *mittags im Seniorenzentrum*. Only on Sundays does she cook at home.", ru: "Обедает она *mittags im Seniorenzentrum*. Дома готовит только по воскресеньям." } },
    { who: "miriam", says: "Die Frau findet das Kochen am Wochenende anstrengend.", right: false,
      text: "Kochen? Dafür habe ich unter der Woche wirklich keine Zeit. Ich komme erst gegen halb acht nach Hause, und dann gibt es Brot mit Käse oder einen Salat. Aber am Wochenende ist das ganz anders. Da gehe ich morgens auf den Markt, kaufe frisches Gemüse und stehe dann stundenlang in der Küche. Für mich ist das die beste Erholung nach einer langen Arbeitswoche.",
      why: { en: "She stands in the kitchen for hours, but for her it is *die beste Erholung*.", ru: "Она часами стоит на кухне, но для неё это *die beste Erholung*." } },
    { who: "karl", says: "Der Mann hat kochen gelernt, als seine Frau im Krankenhaus war.", right: true,
      text: "Bei uns kocht meine Frau, und ich wasche ab. So haben wir das vierzig Jahre lang gemacht. Aber letzten Winter war sie vier Wochen im Krankenhaus, und ich stand plötzlich allein in der Küche. Meine Tochter hat mir dann am Telefon erklärt, was ich machen muss. Jetzt ist meine Frau wieder gesund, aber die Suppe am Samstag, die koche immer noch ich.",
      why: { en: "While his wife was away, his daughter explained on the phone *was ich machen muss*. He still makes the soup today.", ru: "Пока жены не было, дочь по телефону объясняла, *was ich machen muss*. Суп он варит и сейчас." } },
    { who: "lena", says: "Der Frau gefällt ihre Ausbildung nicht.", right: false,
      text: "Ich mache gerade eine Ausbildung zur Köchin. Da stehe ich den ganzen Tag in der Küche, oft bis elf Uhr abends. Viele Leute denken, dass ich zu Hause auch immer etwas Besonderes koche. Aber wenn ich frei habe, will ich keinen Topf mehr sehen. Dann bestelle ich eine Pizza, oder mein Freund macht mir ein Omelett. Die Arbeit selbst gefällt mir aber sehr.",
      why: { en: "At home she does not want to cook, but *die Arbeit selbst gefällt mir aber sehr*. This often comes only in the last sentence.", ru: "Дома готовить она не хочет, но *die Arbeit selbst gefällt mir aber sehr*. Самое важное часто звучит в последнем предложении." } },
  ],
  talk: {
    about: "Frau Klein und Herr Berger wohnen im selben Haus. Sie treffen sich auf der Treppe.",
    names: { sabine: "Frau Klein", tom: "Herr Berger" },
    lines: `
sabine: Guten Abend, Herr Berger. Gut, dass ich Sie treffe. Sie fahren doch bald in den Urlaub, oder?
tom: Guten Abend, Frau Klein. Ja, eigentlich wollten wir schon morgen fahren. Aber unser Sohn ist krank geworden, und jetzt fahren wir erst am Donnerstag.
sabine: Oh, das tut mir leid. Ist es denn etwas Schlimmes?
tom: Nein, er ist nur erkältet. Der Arzt meint, in zwei Tagen ist er wieder gesund. Dann fahren wir zu meinen Schwiegereltern ans Meer, wie jedes Jahr.
sabine: Wie schön, da wünsche ich Ihnen gutes Wetter. Soll ich mich wieder um Ihre Blumen kümmern, wie im letzten Sommer?
tom: Das ist sehr nett, aber dieses Mal übernimmt das meine Schwester. Sie wohnt zwei Wochen in unserer Wohnung, weil sie hier in der Stadt einen Kurs macht.
sabine: Gut, dass Sie mir das sagen. Sonst hätte ich mich gewundert, wenn abends bei Ihnen Licht brennt.
tom: Eine Bitte habe ich aber trotzdem. Wir erwarten ein Paket, und meine Schwester ist tagsüber nicht da. Könnten Sie es vielleicht für uns annehmen?
sabine: Natürlich, das mache ich gern. Ich arbeite ja im Moment zu Hause, da höre ich die Klingel sofort.
tom: Vielen Dank, das hilft uns sehr. Wissen Sie eigentlich, wann der Aufzug endlich repariert wird? Seit einer Woche tragen wir alles in den vierten Stock.
sabine: Ich habe heute Morgen mit der Hausverwaltung telefoniert. Es fehlt noch ein Teil, und das kommt erst nächste Woche. Am Mittwoch soll der Aufzug dann wieder fahren.
tom: Na ja, wenigstens bleiben wir so in Bewegung. Meine Frau sagt immer, das ist besser als jedes Fitnessstudio.
sabine: Da hat Ihre Frau recht. Aber für Herrn Weber im fünften Stock ist das wirklich schwierig. Er ist über achtzig. Deshalb kaufe ich zurzeit für ihn ein.
tom: Das wusste ich gar nicht. Dann kann ich ihm morgen seine Getränke nach oben tragen, die sind ja besonders schwer.
sabine: Darüber freut er sich bestimmt. Und noch etwas: Am zwanzigsten August machen wir im Hof wieder unser Hausfest. Sind Sie dann schon zurück?
tom: Ja, wir kommen am achtzehnten nach Hause. Letztes Jahr konnten wir leider nicht dabei sein, aber dieses Mal kommen wir auf jeden Fall.
sabine: Das freut mich. Jeder bringt etwas zu essen mit, und die Getränke kaufen wir zusammen. Könnten Sie vielleicht Ihren Grill mitbringen? Meiner ist leider kaputt.
tom: Den Grill bringe ich gern mit. Und meine Frau macht bestimmt ihren Kartoffelsalat, den mögen immer alle.
sabine: Wunderbar. Im letzten Jahr war die Musik ein Problem, da haben sich die Nachbarn von gegenüber beschwert. Deshalb machen wir sie diesmal schon um zehn Uhr aus.
tom: Das finde ich richtig, mit kleinen Kindern im Haus ist das auch besser. Brauchen Sie noch Hilfe, wenn Sie die Tische aufstellen?
sabine: Ja, sehr gern. Wir fangen um vierzehn Uhr damit an, und um sechzehn Uhr kommen dann die Gäste.
tom: Dann bin ich um vierzehn Uhr unten im Hof. Jetzt muss ich aber schnell zur Apotheke, die macht gleich zu.
sabine: Dann halte ich Sie nicht länger auf. Und gute Besserung für Ihren Sohn!`,
    items: [
      { line: 2, says: "Herr Berger fährt morgen mit seiner Familie in den Urlaub.", right: false, why: { en: "That was the plan. Because their son is ill, they go *erst am Donnerstag*.", ru: "Таким был план. Но сын заболел, и они едут *erst am Donnerstag*." } },
      { line: 4, says: "Die Familie Berger macht jeden Sommer Urlaub am Meer.", right: true, why: { en: "They go to his parents-in-law by the sea *wie jedes Jahr*.", ru: "Они едут к его тестю и тёще на море *wie jedes Jahr*." } },
      { line: 6, says: "Frau Klein kümmert sich in diesem Sommer um die Blumen der Familie Berger.", right: false, why: { en: "She did it last summer. *Dieses Mal übernimmt das meine Schwester*, says Mr Berger.", ru: "Она делала это прошлым летом. *Dieses Mal übernimmt das meine Schwester*, говорит господин Бергер." } },
      { line: 9, says: "Frau Klein arbeitet zurzeit in ihrer Wohnung.", right: true, why: { en: "*Ich arbeite ja im Moment zu Hause*, so she can take the parcel. *zurzeit* and *im Moment* mean the same.", ru: "*Ich arbeite ja im Moment zu Hause*, поэтому она может принять посылку. *zurzeit* и *im Moment* значат одно и то же." } },
      { line: 11, says: "Der Aufzug soll nächste Woche wieder fahren.", right: true, why: { en: "The missing part comes next week, and *am Mittwoch soll der Aufzug dann wieder fahren*.", ru: "Деталь придёт на следующей неделе, и *am Mittwoch soll der Aufzug dann wieder fahren*." } },
      { line: 13, says: "Herr Weber bekommt beim Einkaufen keine Hilfe.", right: false, why: { en: "Mrs Klein does his shopping: *Deshalb kaufe ich zurzeit für ihn ein*.", ru: "Продукты ему покупает госпожа Кляйн: *Deshalb kaufe ich zurzeit für ihn ein*." } },
      { line: 16, says: "Die Familie Berger war auch letztes Jahr auf dem Hausfest.", right: false, why: { en: "*Letztes Jahr konnten wir leider nicht dabei sein*. This year they are coming.", ru: "*Letztes Jahr konnten wir leider nicht dabei sein*. А в этом году они придут." } },
      { line: 18, says: "Herr Berger bringt seinen Grill zum Fest mit.", right: true, why: { en: "Hers is broken, and he agrees: *Den Grill bringe ich gern mit*.", ru: "Её гриль сломан, и он соглашается: *Den Grill bringe ich gern mit*." } },
      { line: 19, says: "In diesem Jahr gibt es auf dem Fest keine Musik.", right: false, why: { en: "There is music, but it ends early: *schon um zehn Uhr aus*.", ru: "Музыка будет, но закончится рано: *schon um zehn Uhr aus*." } },
      { line: 22, says: "Herr Berger hilft beim Aufstellen der Tische.", right: true, why: { en: "He offers his help and comes when they begin: *Dann bin ich um vierzehn Uhr unten im Hof*.", ru: "Он предлагает помощь и придёт к началу: *Dann bin ich um vierzehn Uhr unten im Hof*." } },
    ],
  },
  calls: [
    { who: "service", at: "phone", says: "Sie möchten heute Abend die Komödie sehen. Sie können noch Karten kaufen.", right: false,
      text: "Willkommen beim Kino Astoria. Heute Abend zeigen wir um achtzehn Uhr den Kinderfilm Der kleine Wolf und um zwanzig Uhr dreißig die Komödie Meine neue Familie. Für die Komödie gibt es heute leider keine Karten mehr. Für morgen und für Sonntag können Sie noch Karten bestellen, am einfachsten auf unserer Internetseite. Bitte holen Sie Ihre Karten spätestens dreißig Minuten vor dem Film an der Kasse ab. Dienstags kosten alle Plätze nur sechs Euro.",
      why: { en: "For the comedy there are *heute leider keine Karten mehr*. You can still order for tomorrow and Sunday.", ru: "На комедию *heute leider keine Karten mehr*. Заказать можно на завтра и на воскресенье." } },
    { who: "bahn", at: "hall", says: "Sie möchten nach Gotha fahren. Sie müssen heute den Bus nehmen.", right: true,
      text: "Achtung an Gleis drei. Der Regionalexpress nach Kassel, Abfahrt vierzehn Uhr zweiunddreißig, fährt heute von Gleis sieben ab. Wegen Bauarbeiten hält dieser Zug heute nicht in Gotha. Fahrgäste nach Gotha nehmen bitte den Bus vor dem Haupteingang. Er fährt um vierzehn Uhr fünfundvierzig ab und braucht ungefähr vierzig Minuten. Ihre Fahrkarte gilt auch im Bus. Bitte beachten Sie, dass Sie im Bus keine Fahrräder mitnehmen können. Wir bitten um Entschuldigung.",
      why: { en: "The train does not stop there today: *Fahrgäste nach Gotha nehmen bitte den Bus*.", ru: "Поезд сегодня там не останавливается: *Fahrgäste nach Gotha nehmen bitte den Bus*." } },
    { who: "wetter", says: "Sie wollen nach Weimar fahren. Auf der Bundesstraße gibt es im Moment keinen Stau.", right: true,
      text: "Guten Morgen, hier sind die Verkehrsmeldungen. Auf der Autobahn zwischen Erfurt und Weimar gab es heute früh einen Unfall. Verletzt wurde zum Glück niemand, aber der Stau ist inzwischen acht Kilometer lang. Dort brauchen Sie ungefähr vierzig Minuten länger. Nehmen Sie am besten die Bundesstraße sieben, dort läuft der Verkehr noch ganz normal. In der Innenstadt von Erfurt ist außerdem die Bahnhofstraße bis Freitag gesperrt. Um halb neun melden wir uns wieder.",
      why: { en: "The traffic jam is on the motorway. On the Bundesstraße *läuft der Verkehr noch ganz normal*.", ru: "Пробка на автобане. А на Bundesstraße *läuft der Verkehr noch ganz normal*." } },
    { who: "radio", says: "Sie haben eine Frage an die Ärztin. Sie können während der Sendung anrufen.", right: false,
      text: "Sie hören Radio Mitte. Heute Abend um zwanzig Uhr beantworten wir wieder Ihre Fragen, und dieses Mal geht es um das Thema Schlaf. Unser Gast ist die Ärztin Anna Weiß. Sie erklärt, warum so viele Menschen nachts wach liegen und was wirklich hilft. Haben Sie selbst eine Frage? Dann schreiben Sie uns bis achtzehn Uhr eine Mail. Anrufen können Sie in der Sendung leider nicht. Am Sonntag um elf wiederholen wir das Gespräch für alle, die heute keine Zeit haben.",
      why: { en: "Questions come by email before the programme. *Anrufen können Sie in der Sendung leider nicht*.", ru: "Вопросы нужно прислать по почте заранее. *Anrufen können Sie in der Sendung leider nicht*." } },
    { who: "praxis", at: "phone", says: "Ihr Bibliotheksausweis ist schon nicht mehr gültig.", right: false,
      text: "Guten Tag, hier ist die Stadtbibliothek mit einer Nachricht für Herrn Novak. Das Buch, das Sie bestellt haben, ist jetzt da. Wir legen es zehn Tage für Sie zurück. Bitte bringen Sie Ihren Ausweis mit, wenn Sie es abholen. Und noch etwas: Ihr Ausweis ist nur noch bis Ende des Monats gültig. Sie können ihn bei uns gleich verlängern. Das kostet fünfzehn Euro für ein Jahr. Donnerstags ist die Bibliothek geschlossen. Auf Wiederhören.",
      why: { en: "It is still valid, but only *bis Ende des Monats*.", ru: "Он ещё действует, но только *bis Ende des Monats*." } },
  ],
};

import type { ListeningSource } from ".";

export const set5: ListeningSource = {
  id: "5",
  question: "Haben Sie ein Haustier?",
  people: [
    { who: "tom", says: "Die Kinder des Mannes kümmern sich selbst um ihre Tiere.", right: true,
      text: "Unsere Kinder wollten unbedingt einen Hund. Das ging aber nicht, weil wir beide arbeiten und tagsüber niemand zu Hause ist. Dann haben wir uns für zwei Meerschweinchen entschieden. Ich habe zuerst gedacht, am Ende mache ich die ganze Arbeit allein. Aber das stimmt nicht. Die Kinder geben ihnen jeden Tag Futter, und samstags machen sie den Käfig sauber. Ich muss nur noch einkaufen.",
      why: { en: "He was afraid of doing all the work himself, *Aber das stimmt nicht*. The children feed the animals and clean the cage.", ru: "Он боялся, что всё придётся делать самому, *Aber das stimmt nicht*. Дети и кормят, и убирают клетку." } },
    { who: "helga", says: "Die Frau möchte bald wieder einen Hund haben.", right: false,
      text: "Ich hatte immer Hunde, mein ganzes Leben lang. Der letzte ist vor zwei Jahren gestorben, und das war sehr traurig für mich. Alle fragen mich, wann ich mir wieder einen hole. Aber mit achtundsiebzig will ich das nicht mehr, denn bei Eis und Schnee kann ich nicht dreimal am Tag hinaus. Zum Glück hat meine Nachbarin einen kleinen Dackel. Der besucht mich oft, und das reicht mir.",
      why: { en: "The others ask about it. She says *will ich das nicht mehr*. Her neighbour's dog is enough for her.", ru: "Спрашивают об этом другие. Она говорит: *will ich das nicht mehr*. Ей хватает собаки соседки." } },
    { who: "miriam", says: "Die Frau hat eine Allergie gegen Katzen.", right: false,
      text: "Ich liebe Katzen, und als Kind hatte ich immer eine. Aber mein Mann bekommt sofort rote Augen, wenn eine Katze im Zimmer ist. Wir haben es mit Tabletten versucht, das hat leider nicht geholfen. Also haben wir jetzt ein Aquarium mit bunten Fischen. Am Anfang fand ich das ein bisschen langweilig. Inzwischen sitze ich abends gern davor, denn dabei kann ich mich wunderbar erholen.",
      why: { en: "It is her husband: *mein Mann bekommt sofort rote Augen*. She herself loves cats.", ru: "Аллергия у мужа: *mein Mann bekommt sofort rote Augen*. Сама она кошек обожает." } },
    { who: "karl", says: "Der Mann findet, dass seine Wohnung für ein Haustier nicht geeignet ist.", right: true,
      text: "Nein, und das hat einen einfachen Grund. Ich wohne in der Stadt, in zwei kleinen Zimmern im dritten Stock. Ein Hund braucht Platz, der muss laufen können, und eine Katze will auch mal nach draußen. Meine Enkel verstehen das nicht, die hätten bei mir gern ein Tier zum Spielen. Aber ich finde, so ein Leben ist für kein Tier schön. Dann fahre ich lieber mit ihnen auf den Bauernhof.",
      why: { en: "Two small rooms on the third floor: *so ein Leben ist für kein Tier schön*. Only his grandchildren see it differently.", ru: "Две маленькие комнаты на высоком этаже: *so ein Leben ist für kein Tier schön*. Иначе считают только внуки." } },
    { who: "lena", says: "Der Kater der Frau lebt im Moment bei ihren Eltern.", right: true,
      text: "Ja, einen Kater, er heißt Moritz und ist schon vierzehn Jahre alt. Ich habe ihn bekommen, als ich in die Schule gekommen bin. Jetzt studiere ich in Köln und wohne in einem Studentenwohnheim, und dort sind Tiere verboten. Deshalb ist Moritz zu Hause bei der Familie geblieben. Ich sehe ihn also nur in den Ferien. Dann liegt er die ganze Nacht auf meinem Bett, so wie früher.",
      why: { en: "Animals are not allowed where she lives, so he stayed *zu Hause bei der Familie*.", ru: "В общежитии животных держать нельзя, поэтому он остался *zu Hause bei der Familie*." } },
  ],
  talk: {
    about: "Felix besucht seine Großmutter.",
    names: { helga: "Großmutter", felix: "Felix" },
    lines: `
helga: Da bist du ja endlich, Felix! Komm herein. Ich habe schon vor einer Stunde mit dir gerechnet.
felix: Hallo Oma, entschuldige bitte. Der Zug war pünktlich, aber dann bin ich in den falschen Bus gestiegen und musste ein ganzes Stück zurückfahren.
helga: Das macht nichts, jetzt bist du ja da. Hast du Hunger? Ich habe Kartoffelsuppe gekocht, die magst du doch so gern.
felix: Danke, aber ich habe im Zug schon ein großes Brötchen gegessen. Ein Stück von deinem Apfelkuchen nehme ich aber gern, der riecht so gut.
helga: Der steht in der Küche, nimm dir, so viel du willst. Und dann musst du mir helfen. Dein Vater hat mir ein neues Telefon geschenkt, und ich verstehe es einfach nicht.
felix: Kein Problem, das zeige ich dir gleich. Was möchtest du denn damit machen? Nur telefonieren?
helga: Nein, telefonieren kann ich schon. Ich möchte Bilder verschicken, so wie meine Freundin Gerda. Die schickt ihren Enkeln jeden Tag ein Foto.
felix: Dann machen wir gleich ein Foto von uns beiden und schicken es an Papa. Siehst du, du musst nur hier unten drücken.
helga: Das ist ja gar nicht so schwer! Aber wenn ich mir das nicht aufschreibe, habe ich es morgen wieder vergessen.
felix: In der Bibliothek gibt es donnerstags auch einen Kurs für Senioren, und der kostet nichts. Dort kannst du alles in Ruhe üben.
helga: Das ist nichts für mich. Donnerstags gehe ich mit Gerda zur Gymnastik, und darauf freue ich mich die ganze Woche. Da frage ich lieber dich.
felix: Gut, dann rufst du mich einfach an. Aber ab April kann ich dich leider nicht mehr so oft besuchen. Ich gehe nämlich für ein halbes Jahr nach Schweden.
helga: Nach Schweden? Was willst du denn da oben? Dort ist es doch immer so kalt und dunkel.
felix: Im Sommer ist es dort fast die ganze Nacht hell! Meine Firma hat in Stockholm ein neues Büro, und ich darf dort sechs Monate lang mitarbeiten.
helga: Das ist natürlich eine schöne Gelegenheit. Aber du wirst mir fehlen. Wer hilft mir denn dann im Garten?
felix: Daran habe ich schon gedacht. Anna hat im Sommer viel Zeit, weil sie dann mit der Schule fertig ist. Sie hat gesagt, dass sie gern jeden Samstag zu dir kommt.
helga: Das freut mich, deine Schwester habe ich lange nicht gesehen. Und kann ich dich in Schweden auch einmal besuchen? Ich bin aber noch nie geflogen.
felix: Du musst auch gar nicht fliegen. Man kann mit dem Zug und mit dem Schiff fahren. Und Papa hat schon gesagt, dass er gern mitkommt.
helga: Mit dem Schiff, das gefällt mir. Dann kaufe ich mir morgen gleich einen warmen Mantel.
felix: Oma, wenn du im Juli kommst, brauchst du doch keinen Mantel! Eine Regenjacke reicht, und die hast du ja schon.
helga: Na gut, dann spare ich das Geld lieber für die Reise. Bleibst du eigentlich bis morgen? Dein altes Zimmer ist fertig.
felix: Sehr gern, ich muss erst am Montag wieder arbeiten. Dann können wir morgen früh zusammen frühstücken.
helga: Wunderbar. Und danach machen wir einen Spaziergang am Fluss.`,
    items: [
      { line: 2, says: "Felix kommt später an, als seine Großmutter gedacht hat.", right: true, why: { en: "She expected him an hour ago. He got on *in den falschen Bus*.", ru: "Она ждала его час назад. Он сел *in den falschen Bus*." } },
      { line: 4, says: "Felix isst bei seiner Großmutter zuerst eine Suppe.", right: false, why: { en: "He ate on the train. He only wants *Ein Stück von deinem Apfelkuchen*.", ru: "Он поел в поезде. Хочет он только *Ein Stück von deinem Apfelkuchen*." } },
      { line: 5, says: "Die Großmutter hat Schwierigkeiten mit ihrem neuen Telefon.", right: true, why: { en: "She got it from Felix's father, and *ich verstehe es einfach nicht*.", ru: "Его подарил отец Феликса, и *ich verstehe es einfach nicht*." } },
      { line: 7, says: "Die Großmutter möchte mit dem Telefon Fotos verschicken.", right: true, why: { en: "She can already make calls. *Ich möchte Bilder verschicken*, like her friend.", ru: "Звонить она уже умеет. *Ich möchte Bilder verschicken*, как подруга." } },
      { line: 11, says: "Die Großmutter will den Kurs in der Bibliothek besuchen.", right: false, why: { en: "*Das ist nichts für mich*: on Thursdays she goes to gymnastics.", ru: "*Das ist nichts für mich*: по четвергам она ходит на гимнастику." } },
      { line: 14, says: "Felix geht zum Studium nach Schweden.", right: false, why: { en: "He goes there to work: *Meine Firma hat in Stockholm ein neues Büro*.", ru: "Он едет туда работать: *Meine Firma hat in Stockholm ein neues Büro*." } },
      { line: 16, says: "Im Sommer hilft Anna der Großmutter im Garten.", right: true, why: { en: "She will have finished school and comes *gern jeden Samstag zu dir*.", ru: "Она как раз закончит школу и будет приходить *gern jeden Samstag zu dir*." } },
      { line: 18, says: "Die Großmutter muss allein nach Schweden reisen.", right: false, why: { en: "Felix's father wants to travel too: *dass er gern mitkommt*.", ru: "Отец Феликса тоже хочет поехать: *dass er gern mitkommt*." } },
      { line: 20, says: "Die Großmutter braucht für die Reise einen warmen Mantel.", right: false, why: { en: "In July *Eine Regenjacke reicht*, and she already has one.", ru: "В июле *Eine Regenjacke reicht*, а она у неё уже есть." } },
      { line: 22, says: "Felix schläft heute bei seiner Großmutter.", right: true, why: { en: "She asks if he is staying until tomorrow: *Sehr gern*. They will have breakfast together.", ru: "Она спрашивает, останется ли он до завтра: *Sehr gern*. Утром они вместе позавтракают." } },
    ],
  },
  calls: [
    { who: "service", at: "hall", says: "Sie wohnen in der Nähe und kaufen heute einen Schrank. Sie müssen ihn selbst nach Hause bringen.", right: false,
      text: "Liebe Kundinnen und Kunden, willkommen im Möbelhaus Winter. In dieser Woche haben wir für alle Regale und Schränke einen besonderen Service. Wenn Sie in dieser Zeit etwas davon kaufen, bringen wir es Ihnen kostenlos nach Hause. Nur wenn Sie mehr als fünfzig Kilometer entfernt wohnen, müssen Sie etwas bezahlen. Und für die Kleinen gibt es im Erdgeschoss ein Spielzimmer. Dort können Ihre Kinder bis achtzehn Uhr spielen, während Sie in Ruhe einkaufen.",
      why: { en: "This week the shop does it: *bringen wir es Ihnen kostenlos nach Hause*.", ru: "На этой неделе это делает магазин: *bringen wir es Ihnen kostenlos nach Hause*." } },
    { who: "praxis", at: "phone", says: "Ihr neuer Ausweis ist fertig. Sie brauchen einen Termin, um ihn abzuholen.", right: false,
      text: "Guten Tag, hier ist das Bürgeramt. Leider ist unser Büro im Moment geschlossen. Sie erreichen uns montags bis freitags von acht bis zwölf Uhr, am Donnerstag auch von vierzehn bis achtzehn Uhr. Wenn Sie einen neuen Pass oder Ausweis brauchen, müssen Sie vorher einen Termin machen. Das können Sie am Telefon oder auf unserer Internetseite tun. Bitte bringen Sie ein neues Foto mit. Fertige Ausweise können Sie ohne Termin abholen. Vielen Dank.",
      why: { en: "You need one only to apply. *Fertige Ausweise können Sie ohne Termin abholen*.", ru: "Запись нужна только для заявления. *Fertige Ausweise können Sie ohne Termin abholen*." } },
    { who: "bahn", at: "hall", says: "Sie machen eine Stadtrundfahrt. In der Pause können Sie den Garten besuchen, ohne etwas zu bezahlen.", right: true,
      text: "Meine Damen und Herren, in wenigen Minuten erreichen wir das Schloss. Dort machen wir eine Pause von fünfzig Minuten. Der Garten ist sehr schön, und der Eintritt ist frei. Für das Schloss selbst reicht die Zeit leider nicht. Toiletten und ein kleines Café finden Sie gleich neben dem Parkplatz. Um vierzehn Uhr fünfzehn fahren wir weiter zum alten Hafen. Bitte seien Sie pünktlich wieder am Bus. Ihre Taschen und Jacken können Sie im Bus lassen.",
      why: { en: "For the garden *der Eintritt ist frei*. Only for the castle there is no time.", ru: "В саду *der Eintritt ist frei*. Времени не хватит только на сам дворец." } },
    { who: "radio", says: "Sie möchten die Übungen mitmachen. Sie brauchen dafür keine besonderen Sportgeräte.", right: true,
      text: "Sie hören Radio Mitte mit unserer Sendung Gesund leben. Viele Menschen sitzen bei der Arbeit acht Stunden am Tag, und abends tut dann der Rücken weh. Was kann man dagegen tun? Der Trainer Paul Winkler zeigt Ihnen heute drei einfache Übungen. Sie brauchen dafür nur einen Stuhl. Wenn Sie jetzt gerade im Auto sitzen, machen Sie bitte nicht mit. Alle Übungen gibt es nach der Sendung auch als Video auf unserer Internetseite.",
      why: { en: "A chair is enough: *Sie brauchen dafür nur einen Stuhl*.", ru: "Хватит обычного стула: *Sie brauchen dafür nur einen Stuhl*." } },
    { who: "wetter", says: "Sie wollen am Wochenende in den Bergen wandern. Dort bleibt es sicher trocken.", right: false,
      text: "Und hier das Wetter für die nächsten Tage. Es bleibt sonnig und sehr heiß, mit bis zu vierunddreißig Grad. Trinken Sie viel, und bleiben Sie mittags am besten im Haus. In den Wäldern ist es inzwischen so trocken, dass schon eine Zigarette ein großes Feuer verursachen kann. Grillen ist dort deshalb bis Ende August verboten. Am Wochenende sind in den Bergen Gewitter möglich. Überall sonst kommt der Regen erst am Montag, und dann wird es endlich kühler.",
      why: { en: "It stays dry everywhere else, but *in den Bergen Gewitter möglich*.", ru: "Сухо будет везде, кроме гор: *in den Bergen Gewitter möglich*." } },
  ],
};

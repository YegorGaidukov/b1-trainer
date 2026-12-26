import type { ListeningSource } from ".";

export const set4: ListeningSource = {
  id: "4",
  question: "Leben Sie lieber in der Stadt oder auf dem Land?",
  people: [
    { who: "felix", says: "Der Mann ist wegen der Arbeit in die Stadt gezogen.", right: true,
      text: "Ich komme aus einem Dorf mit dreihundert Einwohnern. Dort kennt jeder jeden, und als Kind war das wunderbar. Aber nach der Ausbildung habe ich in der Nähe einfach keine Stelle gefunden. Deshalb wohne ich jetzt in Frankfurt, im siebten Stock. An den Lärm habe ich mich inzwischen gewöhnt. Trotzdem fahre ich fast jedes Wochenende zu meinen Eltern, vor allem wegen der Ruhe.",
      why: { en: "Near his village he found no job: *in der Nähe einfach keine Stelle gefunden*. That is why he lives in Frankfurt.", ru: "Рядом с деревней работы не нашлось: *in der Nähe einfach keine Stelle gefunden*. Поэтому он живёт во Франкфурте." } },
    { who: "sabine", says: "Die Frau lebt jetzt lieber in der Stadt.", right: true,
      text: "Wir haben fünf Jahre auf dem Land gelebt, in einem schönen alten Haus mit Garten. Alle haben uns gesagt, das ist ideal für die Kinder. Aber ich saß jeden Tag zwei Stunden im Auto: zur Schule, zum Arzt, zum Einkaufen. Seit einem Jahr sind wir wieder in der Stadt, und ich bin froh darüber. Jetzt gehen die Kinder zu Fuß zur Schule, und ich habe endlich wieder Zeit für mich.",
      why: { en: "They came back a year ago, *und ich bin froh darüber*. The others found the country ideal.", ru: "Год назад они вернулись, *und ich bin froh darüber*. Идеальной деревню считали другие." } },
    { who: "jonas", says: "Der Mann träumt von einem Haus auf dem Land.", right: false,
      text: "Meine Frau träumt von einem Haus auf dem Land, mit Hühnern und Apfelbäumen. Und ich? Ich mag es, wenn abends auf der Straße noch etwas los ist. Ins Kino, ins Konzert, alles zu Fuß, das möchte ich nicht aufgeben. Wir haben jetzt einen kleinen Garten am Stadtrand gemietet. Da ist meine Frau fast jeden Tag, und ich komme am Sonntag zum Grillen. So sind wir beide zufrieden.",
      why: { en: "It is his wife's dream: *Meine Frau träumt*. He does not want to give up the city.", ru: "Это мечта жены: *Meine Frau träumt*. Сам он от города отказываться не хочет." } },
    { who: "helga", says: "Die Frau möchte zu ihrem Sohn ziehen.", right: false,
      text: "Ich lebe seit meiner Geburt in demselben Dorf. Viele junge Leute sind weggegangen, das ist wahr, und der kleine Laden hat auch zugemacht. Aber einsam bin ich deswegen nicht. Meine Nachbarin bringt mir jeden Morgen die Zeitung, und dienstags treffen wir uns zum Kartenspielen. Mein Sohn will, dass ich zu ihm nach Hamburg ziehe. Aber was soll ich denn da? Dort kenne ich doch keinen Menschen.",
      why: { en: "Her son wants it. She asks *Aber was soll ich denn da?*", ru: "Этого хочет сын. А она спрашивает: *Aber was soll ich denn da?*" } },
    { who: "lena", says: "Die Frau arbeitet meistens zu Hause.", right: true,
      text: "Vor drei Jahren sind wir aufs Land gezogen, weil wir uns in der Stadt keine größere Wohnung leisten konnten. Zum Glück muss ich nur noch einmal in der Woche ins Büro, den Rest mache ich von zu Hause aus. Sonst würde das gar nicht funktionieren, denn der Weg dauert anderthalb Stunden. Und morgens trinke ich meinen Kaffee jetzt im Garten und höre den Vögeln zu.",
      why: { en: "She goes to the office *nur noch einmal in der Woche*, the rest she does from home.", ru: "В офис она ездит *nur noch einmal in der Woche*, остальное делает из дома." } },
  ],
  talk: {
    about: "Renate und Karl haben früher in derselben Firma gearbeitet. Sie treffen sich im Park.",
    names: { renate: "Renate", karl: "Karl" },
    lines: `
renate: Guten Morgen, Karl! Ich habe dich fast nicht erkannt. Seit wann hast du denn einen Hund?
karl: Renate, das ist ja schön! Der Hund gehört meiner Tochter. Sie macht gerade eine lange Reise, und so lange wohnt er bei mir.
renate: Der ist ja süß. Dann bist du jetzt bestimmt jeden Tag draußen, auch wenn es regnet.
karl: Dreimal am Tag, und das tut mir richtig gut. Ich schlafe besser, und zwei Kilo habe ich auch schon abgenommen.
renate: Das freut mich. Und wie ist das Leben als Rentner? Vermisst du die Firma manchmal?
karl: Am Anfang war es schwer. Ich saß nur vor dem Fernseher und wusste nicht, was ich den ganzen Tag machen soll. Dann hat mich ein Nachbar in die Fahrradwerkstatt mitgenommen.
renate: In eine Werkstatt? Verdienst du dir da etwas dazu?
karl: Nein, Geld bekommt dort niemand. Wir reparieren alte Fahrräder und geben sie Leuten, die sich kein neues leisten können. Zweimal in der Woche bin ich da, und es macht mir großen Spaß.
renate: Das ist eine schöne Sache. Ich habe noch ein altes Fahrrad im Keller stehen. Das könnt ihr gern haben.
karl: Das nehmen wir sehr gern! Kannst du es uns in die Werkstatt bringen, oder soll ich es abholen?
renate: Abholen wäre besser, denn die Reifen sind kaputt. Am Dienstag bin ich ab zehn Uhr zu Hause.
karl: Gut, dann komme ich am Dienstag mit dem Auto vorbei. Und wie geht es dir? Arbeitest du noch im Büro?
renate: Ja, aber nur noch bis Dezember. Dann höre ich auch auf. Ehrlich gesagt kann ich es kaum erwarten.
karl: Und hast du schon Pläne für die Zeit danach? Du wolltest doch immer Spanisch lernen.
renate: Damit habe ich schon angefangen. Seit September gehe ich jeden Montag in einen Kurs. Ich bin die Älteste dort, aber die jungen Leute sind sehr nett zu mir.
karl: Toll, dass du das machst. Und warum gerade Spanisch? Möchtest du in Spanien Urlaub machen?
renate: Mein Sohn lebt doch in Madrid, und seine Frau spricht kaum Deutsch. Bis jetzt reden wir mit Händen und Füßen. Im Januar besuche ich die beiden, und zwar gleich für zwei Monate.
karl: Zwei Monate, das ist eine lange Zeit. Und wer kümmert sich so lange um deine Wohnung?
renate: Meine Nichte zieht so lange bei mir ein. Sie macht ab Januar ein Praktikum hier in der Stadt und hat noch kein Zimmer. So passt das für uns beide sehr gut.
karl: Das habt ihr gut geplant. Hast du eigentlich gehört, dass sich die alten Kollegen am zehnten November treffen? Um neunzehn Uhr im Restaurant am Rathaus.
renate: Ja, die Einladung habe ich bekommen. Aber für diesen Abend habe ich schon seit dem Sommer Karten für die Oper. Da müsst ihr leider ohne mich feiern.
karl: Schade, alle hätten sich gefreut. Dann rufe ich dich danach an und erzähle dir, wie es war.
renate: Das ist nett von dir. Und jetzt würde ich gern noch ein Stück mit euch gehen, wenn das in Ordnung ist.
karl: Natürlich, sehr gern. Wir wollen zum See, denn dort darf der Hund frei laufen.`,
    items: [
      { line: 2, says: "Karl hat sich einen Hund gekauft.", right: false, why: { en: "He is only looking after it: *Der Hund gehört meiner Tochter*.", ru: "Он за ним только присматривает: *Der Hund gehört meiner Tochter*." } },
      { line: 4, says: "Karl geht es besser, weil er sich viel bewegt.", right: true, why: { en: "He is outside three times a day, *und das tut mir richtig gut*.", ru: "Он гуляет три раза в день, *und das tut mir richtig gut*." } },
      { line: 8, says: "Karl arbeitet in der Werkstatt, ohne Geld dafür zu bekommen.", right: true, why: { en: "Renate asks about money, and he says *Geld bekommt dort niemand*.", ru: "Рената спрашивает про деньги, а он говорит: *Geld bekommt dort niemand*." } },
      { line: 11, says: "Renate bringt ihr altes Fahrrad in die Werkstatt.", right: false, why: { en: "The tyres are broken, so Karl comes for it: *Abholen wäre besser*.", ru: "Шины испорчены, поэтому Карл приедет сам: *Abholen wäre besser*." } },
      { line: 13, says: "Renate freut sich darauf, dass sie bald nicht mehr arbeiten muss.", right: true, why: { en: "She stops working in December: *kann ich es kaum erwarten* means that she is looking forward to it.", ru: "В декабре она перестанет работать: *kann ich es kaum erwarten* значит, что она ждёт этого с нетерпением." } },
      { line: 15, says: "Renate will im Januar einen Spanischkurs anfangen.", right: false, why: { en: "She goes already: *Seit September gehe ich jeden Montag in einen Kurs*. In January she travels.", ru: "Она уже ходит: *Seit September gehe ich jeden Montag in einen Kurs*. А в январе она едет к сыну." } },
      { line: 17, says: "Renate kann sich mit der Frau ihres Sohnes gut unterhalten.", right: false, why: { en: "So far they talk *mit Händen und Füßen*, because the daughter-in-law speaks hardly any German.", ru: "Пока они говорят *mit Händen und Füßen*, потому что невестка почти не знает немецкого." } },
      { line: 19, says: "Renates Nichte wohnt im Januar in Renates Wohnung.", right: true, why: { en: "*Meine Nichte zieht so lange bei mir ein*: she needs a room for her internship.", ru: "*Meine Nichte zieht so lange bei mir ein*: ей нужна комната на время практики." } },
      { line: 21, says: "Renate kommt zum Treffen der alten Kollegen.", right: false, why: { en: "She has tickets for the opera, so *Da müsst ihr leider ohne mich feiern*.", ru: "У неё билеты в оперу, поэтому *Da müsst ihr leider ohne mich feiern*." } },
      { line: 24, says: "Renate und Karl gehen jetzt zusammen spazieren.", right: true, why: { en: "She asks, and he says *Natürlich, sehr gern*. They go to the lake.", ru: "Она спрашивает, а он отвечает *Natürlich, sehr gern*. Они идут к озеру." } },
    ],
  },
  calls: [
    { who: "bahn", at: "hall", says: "Sie wollen nach Dresden fahren. Ihr Zug fällt heute aus.", right: false,
      text: "Eine Information für alle Fahrgäste nach Dresden. Der ICE, Abfahrt zehn Uhr fünfzehn, hat heute ungefähr fünfundzwanzig Minuten Verspätung. Grund dafür ist ein Problem an einer Tür. Fahrgäste, die in Leipzig nach Berlin umsteigen möchten, nehmen bitte den Regionalexpress nach Leipzig auf Gleis fünf. Er fährt in wenigen Minuten ab. Ihre Fahrkarte gilt auch in diesem Zug. Kostenlose Getränke bekommen Sie an der Information in der Halle. Wir bitten um Entschuldigung.",
      why: { en: "It runs, only later: *ungefähr fünfundzwanzig Minuten Verspätung*.", ru: "Он поедет, только позже: *ungefähr fünfundzwanzig Minuten Verspätung*." } },
    { who: "praxis", at: "phone", says: "Sie möchten Ihre neue Brille abholen. Das geht auch am Samstag.", right: true,
      text: "Guten Tag, hier ist Optik Seidel mit einer Nachricht für Frau Schneider. Ihre neue Brille ist fertig, früher als wir gedacht haben. Sie können sie ab morgen bei uns abholen. Bitte bringen Sie eine Viertelstunde Zeit mit, damit wir prüfen können, ob die Brille richtig sitzt. Wir haben montags bis freitags von neun bis achtzehn Uhr geöffnet, am Samstag nur bis dreizehn Uhr. Bezahlen können Sie bar oder mit Karte. Wir freuen uns auf Sie.",
      why: { en: "They are open then too, *nur bis dreizehn Uhr*.", ru: "В субботу тоже открыто, *nur bis dreizehn Uhr*." } },
    { who: "service", at: "hall", says: "Sie sind im Schwimmbad. Sie können noch eine halbe Stunde schwimmen.", right: false,
      text: "Liebe Badegäste, es ist jetzt neunzehn Uhr dreißig. Unser Schwimmbad schließt heute schon um zwanzig Uhr, weil am Abend ein Wettkampf stattfindet. Bitte kommen Sie spätestens in fünfzehn Minuten aus dem Wasser. Die Duschen sind dann noch bis zwanzig Uhr offen. Vergessen Sie bitte Ihre Sachen in den Schränken nicht. Das Café am Eingang bleibt auch am Abend geöffnet. Morgen sind wir wieder von sieben bis zweiundzwanzig Uhr für Sie da.",
      why: { en: "The pool closes in half an hour, but you have to leave the water *spätestens in fünfzehn Minuten*.", ru: "Бассейн закрывается через полчаса, но выйти из воды нужно *spätestens in fünfzehn Minuten*." } },
    { who: "radio", says: "Sie möchten die Karten gewinnen. Wenn Sie gewinnen, müssen Sie die Karten selbst abholen.", right: true,
      text: "Guten Morgen, hier ist Radio Mitte! Heute können Sie bei uns zwei Karten für das Fußballspiel am Samstag gewinnen. Und so geht es: Wir spielen gleich drei Lieder. Wenn Sie wissen, wie das zweite Lied heißt, rufen Sie uns bitte an. Unsere Nummer finden Sie auf unserer Internetseite. Die zehnte Person mit der richtigen Antwort gewinnt. Für die Post ist es leider zu spät, die Karten liegen deshalb bis Freitagabend bei uns im Studio für Sie bereit.",
      why: { en: "It is too late for the post. The tickets are ready *bei uns im Studio*.", ru: "Для почты уже поздно. Билеты лежат *bei uns im Studio*." } },
    { who: "wetter", says: "Sie wollen am Montag vom Bahnhof zum Theater. Sie können mit dem Bus fahren.", right: true,
      text: "Und nun eine Nachricht für alle, die mit der Straßenbahn fahren. Ab Montag werden in der Schillerstraße die Schienen erneuert. Die Linien eins und sechs fahren deshalb drei Wochen lang nicht durch das Zentrum. Zwischen dem Bahnhof und dem Theater fahren in dieser Zeit aber Busse, und zwar alle zehn Minuten. Nur am Sonntag müssen Sie etwas länger warten. Eine neue Fahrkarte brauchen Sie für den Bus nicht. Die Arbeiten sollen am zwanzigsten März fertig sein.",
      why: { en: "The trams do not run through the centre, but *Zwischen dem Bahnhof und dem Theater fahren in dieser Zeit aber Busse*.", ru: "Трамваи через центр не ходят, но *Zwischen dem Bahnhof und dem Theater fahren in dieser Zeit aber Busse*." } },
  ],
};

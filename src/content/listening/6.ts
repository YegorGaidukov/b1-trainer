import type { ListeningSource } from ".";

export const set6: ListeningSource = {
  id: "6",
  question: "Kaufen Sie gern im Internet ein?",
  people: [
    { who: "sabine", says: "Die Frau kauft ihre Kleidung im Internet.", right: false,
      text: "Bücher, Spielzeug, Geschenke, das bestelle ich alles am Computer, meistens abends, wenn die Kinder schlafen. Das spart mir wirklich viel Zeit. Aber bei Kleidung mache ich das nicht mehr. Dreimal habe ich Schuhe bestellt, und dreimal haben sie nicht gepasst. Dann steht man bei der Post und schickt alles wieder zurück. Eine Hose oder ein Kleid muss ich anprobieren, und deshalb gehe ich dafür in die Stadt.",
      why: { en: "She orders almost everything, *Aber bei Kleidung mache ich das nicht mehr*.", ru: "Она заказывает почти всё, *Aber bei Kleidung mache ich das nicht mehr*." } },
    { who: "felix", says: "Der Mann kauft meistens gebrauchte Sachen.", right: true,
      text: "Ehrlich gesagt kaufe ich überhaupt nicht viel. Meine Möbel, mein Fahrrad und sogar mein Computer haben vorher anderen Leuten gehört. Im Internet findet man solche Sachen ganz leicht, und oft sehen sie noch aus wie neu. Kleine Sachen hole ich selbst mit dem Fahrrad ab. Beim Sofa musste mir ein Freund mit seinem Auto helfen. So spare ich Geld, und weniger Müll gibt es auch.",
      why: { en: "His things *haben vorher anderen Leuten gehört*, so they are second-hand.", ru: "Его вещи *haben vorher anderen Leuten gehört*, то есть они подержанные." } },
    { who: "renate", says: "Der Frau sind die kleinen Geschäfte in ihrer Straße wichtig.", right: true,
      text: "Meine Tochter sagt, im Internet ist alles billiger. Das kann schon sein. Aber in unserer Straße haben in den letzten Jahren vier Läden zugemacht, und das finde ich schlimm. Deshalb kaufe ich meine Bücher bei Herrn Lange an der Ecke und mein Brot beim Bäcker nebenan. Dort kennt man mich, und wir reden immer ein paar Minuten. Dafür bezahle ich gern ein bisschen mehr.",
      why: { en: "Four shops have closed, *und das finde ich schlimm*. She even pays more to buy there.", ru: "Четыре магазина закрылись, *und das finde ich schlimm*. Она готова даже платить дороже." } },
    { who: "jonas", says: "Der Mann geht einmal in der Woche in den Supermarkt.", right: false,
      text: "Den großen Einkauf im Supermarkt habe ich immer gehasst, die vielen Leute und die langen Schlangen an der Kasse. Seit ein paar Monaten bestellen wir unsere Lebensmittel, und sie kommen jeden Freitagabend direkt in die Küche. Das kostet vier Euro extra, aber das ist es mir wert. Nur Obst und Gemüse hole ich immer noch selbst auf dem Markt. Das möchte ich sehen und riechen, bevor ich es kaufe.",
      why: { en: "The food is delivered: *bestellen wir unsere Lebensmittel*. He goes only to the market.", ru: "Продукты им привозят: *bestellen wir unsere Lebensmittel*. Сам он ходит только на рынок." } },
    { who: "miriam", says: "Die Frau bestellt im Internet sofort, was ihr gefällt.", right: false,
      text: "Früher habe ich ständig im Internet eingekauft, oft auch Dinge, die ich gar nicht brauchte. Ein Klick, und schon war wieder ein Paket unterwegs. Am Ende des Monats war dann kein Geld mehr da. Jetzt habe ich eine Regel: Ich schreibe auf, was ich kaufen möchte, und warte eine Woche. Meistens will ich es danach gar nicht mehr haben. Seitdem gebe ich nur noch halb so viel aus.",
      why: { en: "That was *Früher*. Today she writes it down *und warte eine Woche*.", ru: "Так было *Früher*. Теперь она записывает желание *und warte eine Woche*." } },
  ],
  talk: {
    about: "Frau Berg möchte eine Wohnung mieten. Herr Lorenz zeigt ihr die Wohnung.",
    names: { lena: "Frau Berg", tom: "Herr Lorenz" },
    lines: `
lena: Guten Tag, Herr Lorenz. Mein Name ist Berg, wir haben gestern telefoniert. Ich hoffe, ich bin nicht zu früh.
tom: Guten Tag, Frau Berg. Nein, Sie sind ganz pünktlich. Kommen Sie bitte herein. Die Wohnung liegt im dritten Stock, und einen Aufzug haben wir leider nicht.
lena: Das macht nichts, im Moment wohne ich sogar im fünften Stock ohne Aufzug. Oh, das Wohnzimmer ist ja schön hell!
tom: Ja, hier haben Sie den ganzen Nachmittag Sonne. Das Schlafzimmer liegt zum Hof, dort ist es nachts sehr ruhig. Und das hier ist das kleine Zimmer. Haben Sie Kinder?
lena: Nein, ich wohne allein. Aber ich arbeite drei Tage in der Woche zu Hause und suche schon lange eine Wohnung mit einem Arbeitszimmer. Das hier wäre ideal.
tom: Das freut mich. Und hier ist die Küche. Der Herd und der Kühlschrank sind neu, und beide gehören zur Wohnung.
lena: Sehr gut, dann kann ich meine alten Geräte verkaufen. Und wie hoch ist die Miete genau? In der Anzeige stand siebenhundertzwanzig Euro.
tom: Das ist richtig, aber dazu kommen noch hundertfünfzig Euro für Heizung und Wasser. Den Vertrag für den Strom machen Sie selbst.
lena: Das ist etwas mehr, als ich gedacht habe. Aber die Wohnung liegt sehr schön, da ist das in Ordnung. Wie weit ist es denn bis zur Straßenbahn?
tom: Die Haltestelle ist gleich um die Ecke, zu Fuß sind das drei Minuten. Nur mit dem Parken ist es hier schwierig. Haben Sie ein Auto?
lena: Nein, das habe ich letztes Jahr verkauft. Aber ich habe zwei Fahrräder. Kann ich die irgendwo hinstellen?
tom: Natürlich, im Hof gibt es einen Platz dafür, sogar mit einem Dach. Und im Keller haben Sie noch einen eigenen Raum für Ihre Sachen.
lena: Das klingt gut. Und wie sind die Nachbarn? Ich spiele nämlich Klavier, meistens eine Stunde am Abend.
tom: Unten wohnt ein junges Paar, und oben wohne ich selbst mit meiner Frau. Uns stört das überhaupt nicht, wir hören gern Musik. Nur nach zehn Uhr sollte es im Haus ruhig sein.
lena: Das ist kein Problem, so spät spiele ich nie. Ab wann ist die Wohnung denn frei?
tom: Eigentlich ab dem ersten Mai. Aber das Bad wird noch renoviert, und das dauert ungefähr zwei Wochen länger. Sie könnten also am fünfzehnten Mai einziehen.
lena: Das passt mir sogar besser, denn meine alte Wohnung habe ich noch bis Ende Mai. Dann habe ich beim Umzug keinen Stress.
tom: Sehr schön. Ich muss Ihnen aber ehrlich sagen, dass sich noch zwei andere Leute für die Wohnung interessieren. Die kommen heute Abend.
lena: Das verstehe ich. Also, ich würde die Wohnung sehr gern nehmen. Welche Papiere brauchen Sie denn von mir?
tom: Nur eine Kopie von Ihrem Ausweis und eine Bescheinigung von Ihrer Firma, auf der Ihr Gehalt steht. Das können Sie mir einfach per Mail schicken.
lena: Das mache ich noch heute. Und wann kann ich mit einer Antwort rechnen?
tom: Ich spreche am Wochenende mit meiner Frau, und am Montag rufe ich Sie an, auch wenn es nicht klappt.
lena: Vielen Dank, Herr Lorenz. Dann warte ich auf Ihren Anruf. Auf Wiedersehen!`,
    items: [
      { line: 2, says: "In dem Haus gibt es einen Aufzug.", right: false, why: { en: "The flat is on the third floor, *und einen Aufzug haben wir leider nicht*.", ru: "Квартира высоко, *und einen Aufzug haben wir leider nicht*." } },
      { line: 5, says: "Frau Berg braucht das kleine Zimmer für ihr Kind.", right: false, why: { en: "She lives alone and works at home, so she wants *eine Wohnung mit einem Arbeitszimmer*.", ru: "Она живёт одна и работает дома, поэтому ищет *eine Wohnung mit einem Arbeitszimmer*." } },
      { line: 6, says: "Frau Berg muss für die Küche keinen Kühlschrank kaufen.", right: true, why: { en: "Cooker and fridge *gehören zur Wohnung*. She can sell her old ones.", ru: "Плита и холодильник *gehören zur Wohnung*. Свои старые она может продать." } },
      { line: 8, says: "Die Wohnung kostet im Monat mehr als siebenhundertzwanzig Euro.", right: true, why: { en: "*dazu kommen noch hundertfünfzig Euro* for heating and water.", ru: "*dazu kommen noch hundertfünfzig Euro* за отопление и воду." } },
      { line: 11, says: "Frau Berg braucht einen Parkplatz für ihr Auto.", right: false, why: { en: "*das habe ich letztes Jahr verkauft*. She needs a place for her two bicycles.", ru: "*das habe ich letztes Jahr verkauft*. Место ей нужно для двух велосипедов." } },
      { line: 14, says: "Frau Berg darf in der Wohnung Klavier spielen.", right: true, why: { en: "He likes music: *Uns stört das überhaupt nicht*. It only has to be quiet after ten.", ru: "Он любит музыку: *Uns stört das überhaupt nicht*. Тихо должно быть только после десяти." } },
      { line: 16, says: "Frau Berg kann am ersten Mai einziehen.", right: false, why: { en: "The bathroom is not ready then. It will be *am fünfzehnten Mai*.", ru: "Ванная к этому времени не готова. Въехать можно *am fünfzehnten Mai*." } },
      { line: 17, says: "Frau Berg hat ihre alte Wohnung noch bis Ende Mai.", right: true, why: { en: "*meine alte Wohnung habe ich noch bis Ende Mai*. So she has time for the move.", ru: "*meine alte Wohnung habe ich noch bis Ende Mai*. Так у неё есть время на переезд." } },
      { line: 20, says: "Herr Lorenz möchte wissen, wie viel Frau Berg verdient.", right: true, why: { en: "He asks for a paper from her firm, *auf der Ihr Gehalt steht*. *Gehalt* is what one earns.", ru: "Он просит справку, *auf der Ihr Gehalt steht*. *Gehalt* значит зарплата." } },
      { line: 22, says: "Frau Berg soll am Montag bei Herrn Lorenz anrufen.", right: false, why: { en: "He calls her: *am Montag rufe ich Sie an*.", ru: "Позвонит он сам: *am Montag rufe ich Sie an*." } },
    ],
  },
  calls: [
    { who: "bahn", at: "hall", says: "Sie sitzen ganz hinten im Zug und wollen nach Leipzig. Sie müssen in einen anderen Wagen gehen.", right: true,
      text: "Liebe Fahrgäste, in wenigen Minuten erreichen wir Erfurt. Dort wird unser Zug geteilt. Die vorderen vier Wagen fahren weiter nach Leipzig, die hinteren drei Wagen fahren nach Nürnberg. Bitte prüfen Sie, ob Sie im richtigen Wagen sitzen. Wohin Ihr Wagen fährt, steht auch auf den Anzeigen über den Türen. Wir bleiben in Erfurt zehn Minuten stehen, Sie haben also genug Zeit. Das Restaurant finden Sie in Wagen zwei. Dort gibt es heute auch warme Gerichte.",
      why: { en: "At the back you go to Nürnberg. Only *Die vorderen vier Wagen fahren weiter nach Leipzig*.", ru: "Задние вагоны идут в Нюрнберг. Только *Die vorderen vier Wagen fahren weiter nach Leipzig*." } },
    { who: "praxis", at: "phone", says: "Ihr Sohn ist im Kindergarten. Sie müssen ihn heute früher abholen.", right: true,
      text: "Guten Morgen, Frau Koch, hier ist der Kindergarten Sonnenschein. Machen Sie sich bitte keine Sorgen, Ihrem Sohn geht es gut. Aber wir haben ein Problem mit der Heizung, und in den Räumen sind es nur vierzehn Grad. Deshalb schließen wir heute schon um zwölf Uhr. Ein warmes Mittagessen bekommen die Kinder vorher noch. Bitte holen Sie ihn bis dahin ab, oder schicken Sie jemanden. Morgen funktioniert die Heizung wieder, und wir öffnen wie immer um sieben Uhr.",
      why: { en: "The heating does not work, so *schließen wir heute schon um zwölf Uhr*. Her son is well.", ru: "Не работает отопление, поэтому *schließen wir heute schon um zwölf Uhr*. С сыном всё хорошо." } },
    { who: "radio", says: "Sie haben heute Abend keine Zeit. Sie können den Film auch in zwei Wochen noch im Internet sehen.", right: false,
      text: "Radio Mitte, und hier ist unser Tipp für heute Abend. Um zwanzig Uhr fünfzehn kommt im Fernsehen der Film Das Haus am Meer. Er erzählt von drei Geschwistern, die nach vielen Jahren in ihr altes Haus zurückkommen. Das klingt traurig, aber man lacht auch viel. Für kleine Kinder ist der Film allerdings nichts. Wenn Sie heute keine Zeit haben, finden Sie ihn noch bis Sonntag im Internet. Und um zweiundzwanzig Uhr spricht die Schauspielerin Eva Roth über ihre Arbeit.",
      why: { en: "It is on the internet, but only *bis Sonntag*.", ru: "В интернете он есть, но только *bis Sonntag*." } },
    { who: "service", at: "hall", says: "Sie sind im Museum. Sie dürfen Fotos machen.", right: true,
      text: "Liebe Besucherinnen und Besucher, willkommen im Technikmuseum. Um elf Uhr beginnt eine Führung durch unsere neue Ausstellung über alte Flugzeuge. Wir treffen uns am Eingang, und die Führung kostet nichts extra. Bitte nehmen Sie keine großen Taschen mit in die Ausstellung. Dafür gibt es Schränke neben der Kasse. Fotografieren können Sie überall, aber bitte ohne Blitz. Essen und trinken dürfen Sie nur in unserem Café im Erdgeschoss. Wir wünschen Ihnen viel Spaß.",
      why: { en: "Only the flash is forbidden: *Fotografieren können Sie überall*.", ru: "Нельзя только со вспышкой: *Fotografieren können Sie überall*." } },
    { who: "wetter", says: "Ihr Kind geht in die Schule in der Lindenallee. Es hat morgen frei.", right: false,
      text: "Und nun eine Nachricht für alle, die in der Südstadt wohnen. Morgen wird dort an den Wasserleitungen gearbeitet. Von neun bis ungefähr fünfzehn Uhr gibt es deshalb in der Goethestraße und in der Lindenallee kein Wasser. Stellen Sie sich also am besten heute Abend ein paar volle Flaschen in die Küche. In der Schule in der Lindenallee findet der Unterricht trotzdem statt. Mit dem Auto brauchen Sie in der Goethestraße morgen etwas mehr Zeit.",
      why: { en: "There is no water, but *findet der Unterricht trotzdem statt*.", ru: "Воды не будет, но *findet der Unterricht trotzdem statt*." } },
  ],
};

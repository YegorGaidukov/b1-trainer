import type { ListeningSource } from ".";

export const set1: ListeningSource = {
  id: "1",
  question: "Brauchen Sie ein eigenes Auto?",
  people: [
    { who: "karl", says: "Der Mann hätte gern wieder ein eigenes Auto.", right: false,
      text: "Ich habe mein Auto letztes Jahr verkauft, nach über vierzig Jahren. Meine Tochter hat gesagt: Papa, du fährst doch nur noch zum Supermarkt. Und sie hatte recht. Am Anfang war das schon komisch. Aber jetzt habe ich eine Jahreskarte für den Bus, und zum Einkaufen nehme ich das Fahrrad. Ehrlich gesagt vermisse ich das Auto überhaupt nicht. Und Geld spare ich auch noch.",
      why: { en: "He says that he does not miss the car at all: *vermisse ich das Auto überhaupt nicht*. It was strange only at the beginning.", ru: "Он говорит, что совсем не скучает по машине: *vermisse ich das Auto überhaupt nicht*. Странно было только в начале." } },
    { who: "sabine", says: "Die Frau braucht das Auto für den Weg zur Arbeit.", right: true,
      text: "Bei uns auf dem Dorf geht es gar nicht ohne. Der Bus fährt zweimal am Tag, morgens um sieben und mittags um eins. Ich arbeite aber im Krankenhaus, oft auch nachts. Wie soll ich da hinkommen? In der Zeitung lese ich immer, man soll das Auto stehen lassen. Das würde ich ja gern machen. Aber dann müsste erst einmal abends ein Bus fahren.",
      why: { en: "She works in a hospital, often at night, and the last bus leaves at one: *Wie soll ich da hinkommen?* That she would like to leave the car at home changes nothing.", ru: "Она работает в больнице, часто по ночам, а последний автобус уходит в час дня: *Wie soll ich da hinkommen?* То, что она бы с радостью оставила машину дома, ничего не меняет." } },
    { who: "lena", says: "Die Studentin leiht sich manchmal ein Auto.", right: true,
      text: "Ich habe zwar den Führerschein, aber kein Auto. Das könnte ich mir als Studentin auch gar nicht leisten. Wenn ich mal eins brauche, zum Beispiel für einen Umzug, dann leihe ich mir das von meinem Bruder. Oder ich miete eins für ein paar Stunden, das geht heute ganz einfach mit dem Handy. In der Stadt finde ich sowieso nie einen Parkplatz.",
      why: { en: "She owns no car, but when she needs one, she borrows her brother's: *leihe ich mir das von meinem Bruder*.", ru: "Своей машины у неё нет, но когда нужно, она берёт её у брата: *leihe ich mir das von meinem Bruder*." } },
    { who: "tom", says: "Der Mann fährt heute mit der Bahn zur Arbeit.", right: true,
      text: "Früher bin ich jeden Morgen mit dem Auto ins Büro gefahren. Das waren fünfzig Minuten, und die Hälfte davon stand ich im Stau. Dann hat meine Firma uns angeboten, die Fahrkarte für die Bahn zu bezahlen. Jetzt sitze ich im Zug und lese in Ruhe meine Mails. Das Auto haben wir noch, aber nur für den Urlaub und für Ausflüge mit den Kindern.",
      why: { en: "*Früher* he drove. *Jetzt sitze ich im Zug* says how it is today. The car is only for holidays and trips.", ru: "На машине он ездил *früher*. Как сейчас, говорит *Jetzt sitze ich im Zug*. Машина осталась только для отпуска и поездок с детьми." } },
    { who: "helga", says: "Die Frau hat wegen des Autos manchmal Streit mit den Nachbarn.", right: false,
      text: "Also, ich finde, jeder soll das so machen, wie er möchte. Mein Mann und ich, wir teilen uns ein Auto mit unseren Nachbarn. Das klappt seit drei Jahren wunderbar. Wir schreiben in einen Kalender, wer wann fährt, und die Kosten teilen wir genau durch zwei. Manche Freunde haben gesagt, das gibt bestimmt Streit. Aber bis heute hatten wir noch kein einziges Problem.",
      why: { en: "Only her friends expected a quarrel. She herself says *noch kein einziges Problem*.", ru: "Ссоры ждали только друзья. Сама она говорит: *noch kein einziges Problem*." } },
  ],
  talk: {
    about: "Miriam trifft Jonas auf dem Markt. Die beiden kennen sich schon lange.",
    names: { miriam: "Miriam", jonas: "Jonas" },
    lines: `
miriam: Hallo Jonas, das ist ja eine Überraschung! Was machst du denn hier auf dem Markt? Ich dachte, du arbeitest samstags immer im Reisebüro.
jonas: Hallo Miriam! Nein, im Reisebüro bin ich schon seit einem halben Jahr nicht mehr. Ich verkaufe jetzt mein eigenes Brot. Das hier ist mein Stand.
miriam: Du bist Bäcker geworden? Das ist ja toll. Aber du hast doch nie eine Ausbildung zum Bäcker gemacht, oder?
jonas: Doch, aber das ist lange her. Nach der Schule habe ich in der Bäckerei von meinem Onkel gelernt. Danach war das Backen zwanzig Jahre lang nur mein Hobby.
miriam: Und warum hast du jetzt gewechselt? Hat dir die Arbeit im Reisebüro keinen Spaß mehr gemacht?
jonas: Doch, die Arbeit war in Ordnung, und die Kollegen waren sehr nett. Aber die meisten Leute buchen ihre Reisen heute im Internet. Unser Büro wurde geschlossen, und da habe ich mir gesagt: Jetzt oder nie.
miriam: Das war bestimmt keine leichte Entscheidung. Was hat denn deine Frau dazu gesagt?
jonas: Die hat sich sofort gefreut. Sie sagt mir schon lange, dass ich das einmal versuchen soll. Nur meine Eltern hatten Angst, dass ich mein ganzes Geld verliere.
miriam: Und wo backst du das alles? Das machst du doch bestimmt nicht zu Hause in deiner Küche.
jonas: Nein, das geht leider nicht, dafür gibt es zu strenge Regeln. Ich habe die Küche von einem Restaurant gemietet. Das Restaurant braucht sie erst ab mittags, und ich bin schon um drei Uhr nachts da.
miriam: Um drei Uhr nachts fängst du an? Das könnte ich nicht. Ich bin ja schon müde, wenn ich um sieben aufstehen muss.
jonas: Man gewöhnt sich daran. Schade ist nur, dass ich abends kaum noch Freunde treffe, weil ich so früh ins Bett gehe. Dafür habe ich jeden Nachmittag Zeit für meine Kinder. Das war früher nie möglich.
miriam: Und kannst du von dem Brot leben? Entschuldige, dass ich so direkt frage.
jonas: Kein Problem. Im Moment verdiene ich weniger als früher, das muss ich zugeben. Aber es werden jede Woche mehr Kunden, und zwei Cafés bestellen schon regelmäßig bei mir.
miriam: Vielleicht habe ich da auch etwas für dich. Wir feiern am Samstag, dem zwölften Juni, ein Sommerfest in der Schule. Könntest du uns dafür hundert Brötchen backen?
jonas: Hundert Brötchen, das schaffe ich. Samstags stehe ich bis eins hier auf dem Markt. Aber danach kann ich die Brötchen gleich zu euch in die Schule bringen. Dann muss sie niemand abholen.
miriam: Das wäre wunderbar. Und jetzt möchte ich natürlich auch ein Brot kaufen. Welches kannst du mir denn empfehlen?
jonas: Nimm das mit den Nüssen, das mögen alle. Und das schenke ich dir heute.
miriam: Nein, das möchte ich wirklich bezahlen. Du musst doch davon leben. Hier sind fünf Euro.
jonas: Na gut, vielen Dank. Aber dann kommst du bald mal mit deiner Familie zum Kaffee zu uns. Wie wäre es gleich am Sonntag?
miriam: Am nächsten Wochenende sind wir leider bei meiner Schwester in Köln. Aber danach haben wir Zeit, und dann kommen wir sehr gern.`,
    items: [
      { line: 2, says: "Jonas arbeitet samstags im Reisebüro.", right: false, why: { en: "That is what Miriam thinks. Jonas left half a year ago: *seit einem halben Jahr nicht mehr*.", ru: "Так думает Мириам. Йонас ушёл оттуда полгода назад: *seit einem halben Jahr nicht mehr*." } },
      { line: 4, says: "Jonas hat den Beruf Bäcker gelernt.", right: true, why: { en: "Miriam doubts it, and he answers *Doch*: he learnt it in his uncle's bakery after school.", ru: "Мириам сомневается, а он отвечает *Doch*: после школы он учился в пекарне у дяди." } },
      { line: 6, says: "Jonas hatte Probleme mit seinen Kollegen im Reisebüro.", right: false, why: { en: "His colleagues were *sehr nett*. The office was closed because people book on the internet.", ru: "Коллеги были *sehr nett*. Бюро закрыли, потому что люди бронируют поездки в интернете." } },
      { line: 8, says: "Die Frau von Jonas war zuerst gegen seine Idee.", right: false, why: { en: "She was glad at once: *Die hat sich sofort gefreut*. Only his parents were afraid.", ru: "Она сразу обрадовалась: *Die hat sich sofort gefreut*. Боялись только родители." } },
      { line: 10, says: "Jonas backt sein Brot in der Küche eines Restaurants.", right: true, why: { en: "At home the rules are too strict, so he rents one: *die Küche von einem Restaurant gemietet*.", ru: "Дома нельзя, правила слишком строгие, поэтому он снимает кухню: *die Küche von einem Restaurant gemietet*." } },
      { line: 12, says: "Jonas hat heute mehr Zeit für seine Kinder als früher.", right: true, why: { en: "He has time for them every afternoon, and *das war früher nie möglich*. It is his friends he sees less.", ru: "Он свободен для них каждый день после обеда, и *das war früher nie möglich*. Реже он видит друзей." } },
      { line: 14, says: "Jonas verdient mit dem Brot mehr als im Reisebüro.", right: false, why: { en: "At the moment it is *weniger als früher*. What is growing is the number of customers.", ru: "Сейчас это *weniger als früher*. Растёт только число покупателей." } },
      { line: 16, says: "Jonas bringt die Brötchen selbst in die Schule.", right: true, why: { en: "He brings them after the market: *zu euch in die Schule bringen*. Nobody has to collect them.", ru: "Он привезёт их после рынка: *zu euch in die Schule bringen*. Забирать никому не придётся." } },
      { line: 19, says: "Miriam bekommt das Brot geschenkt.", right: false, why: { en: "He offers it as a present, but she wants to pay: *Hier sind fünf Euro*.", ru: "Он хочет подарить, но она платит: *Hier sind fünf Euro*." } },
      { line: 21, says: "Miriam besucht am nächsten Wochenende ihre Schwester.", right: true, why: { en: "*Am nächsten Wochenende* they are at her sister's in Cologne. The coffee at Jonas' comes later.", ru: "*Am nächsten Wochenende* они у её сестры в Кёльне. На кофе к Йонасу они придут позже." } },
    ],
  },
  calls: [
    { who: "praxis", at: "phone", says: "Sie brauchen ein Rezept. Sie können es im Internet bestellen.", right: true,
      text: "Guten Tag, hier ist die Praxis Doktor Lehmann. Wir haben Urlaub. Unsere Praxis ist vom zweiten bis zum dreizehnten August geschlossen. In dringenden Fällen hilft Ihnen die Praxis Doktor Sommer in der Gartenstraße zwölf. Bitte rufen Sie dort an, bevor Sie hingehen. Wenn Sie nur ein Rezept brauchen, können Sie es auch im August über unsere Internetseite bestellen. Eine Kollegin schickt es Ihnen dann mit der Post. Vielen Dank für Ihren Anruf.",
      why: { en: "The doctor is on holiday, but prescriptions can still be ordered *über unsere Internetseite*.", ru: "Врач в отпуске, но рецепт всё равно можно заказать *über unsere Internetseite*." } },
    { who: "bahn", at: "hall", says: "Sie sitzen im Zug nach Hamburg. Sie können heute an Ihrem Platz etwas zu essen kaufen.", right: true,
      text: "Sehr geehrte Fahrgäste, willkommen im ICE nach Hamburg. Heute fehlen leider die Wagen einundzwanzig bis vierundzwanzig. Wenn Sie dort einen Platz reserviert haben, gehen Sie bitte zu unseren Mitarbeitern im Wagen sieben. Die Kollegen suchen dort einen neuen Platz für Sie. Auch das Restaurant ist heute geschlossen. Getränke und belegte Brötchen können Sie aber an Ihrem Platz kaufen. Unsere Mitarbeiter kommen in wenigen Minuten zu Ihnen. Wir wünschen Ihnen eine gute Reise.",
      why: { en: "The restaurant is closed, but the staff come round and sell *belegte Brötchen* at your seat.", ru: "Ресторан закрыт, но сотрудники проходят по вагонам и продают *belegte Brötchen* прямо у места." } },
    { who: "radio", says: "Sie möchten auf den Flohmarkt gehen. Bei Regen findet er in einer Halle statt.", right: false,
      text: "Und nun noch ein Tipp für das Wochenende. Am Sonntag ist im Stadtpark wieder der große Flohmarkt. Von zehn bis achtzehn Uhr können Sie dort Bücher, Kleidung und Möbel finden. Für die Kinder gibt es ein Puppentheater und viele Spiele, und der Eintritt ist frei. Parkplätze gibt es am Park nicht. Kommen Sie also am besten mit der Straßenbahn, Linie vier. Wenn es regnet, findet der Flohmarkt eine Woche später statt.",
      why: { en: "Rain moves it to another day, not to another place: *eine Woche später*.", ru: "Из-за дождя меняется день, а не место: *eine Woche später*." } },
    { who: "service", at: "hall", says: "Sie kaufen heute im Kaufhaus eine Winterjacke zum halben Preis. Sie können sie morgen zurückgeben.", right: false,
      text: "Liebe Kundinnen und Kunden, heute haben wir ein besonderes Angebot für Sie. In der zweiten Etage bekommen Sie alle Winterjacken und Mäntel zum halben Preis. Das Angebot gilt nur heute bis zwanzig Uhr. Probieren Sie bitte alles in Ruhe an, denn diese Jacken und Mäntel können Sie später nicht zurückgeben. Und danach laden wir Sie in unser Restaurant in der vierten Etage ein. Zu jedem Stück Kuchen bekommen Sie heute eine Tasse Kaffee kostenlos.",
      why: { en: "For the cheap jackets it says *können Sie später nicht zurückgeben*. That is why you should try them on first.", ru: "Про дешёвые куртки сказано: *können Sie später nicht zurückgeben*. Поэтому их и советуют сначала примерить." } },
    { who: "wetter", says: "Sie planen einen Ausflug. Am Sonntag bleibt es trocken.", right: true,
      text: "Und hier das Wetter für das Wochenende. Am Samstagvormittag scheint im Norden und Osten noch die Sonne, im Süden regnet es schon. Am Nachmittag kommt der Regen dann auch in den Norden, und am Abend sind dort Gewitter möglich. Es wird deutlich kühler als heute, mit höchstens neunzehn Grad. Am Sonntag regnet es im ganzen Land nicht mehr, aber es bleibt kühl. Wenn Sie draußen etwas vorhaben, warten Sie also lieber bis Sonntag.",
      why: { en: "The rain is on Saturday. On Sunday *regnet es im ganzen Land nicht mehr*, it is only cool.", ru: "Дождь будет в субботу. В воскресенье *regnet es im ganzen Land nicht mehr*, просто прохладно." } },
  ],
};

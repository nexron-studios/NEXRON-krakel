# Activity Original (Piatnik): Kernregeln als Referenz für eine Software-Umsetzung

Quellenlage in Kürze:

- **Aktuelle Ausgabe:** Spielregel „Activity Original“, Piatnik-Spiel Nr. 602825, „© 2002, 2015 Piatnik, Wien“. Volltext als PDF (gescannte Seiten, vollständig gelesen) bei [spielezar.ch](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf). Im Folgenden **R2015** genannt.
- Dass diese Regel zur heute verkauften Schachtel gehört, stützt die EAN: Händler führen „Activity Original“ unter EAN 9001890602825 / Herstellernummer 6028 ([alternate.de](https://www.alternate.de/Piatnik/Activity-Original-Partyspiel/html/product/1754826), [fromaustria.com](https://fromaustria.com/en/piatnik/activity-original-1)). Die Ziffern 602825 stecken in der EAN und entsprechen der Spielnummer auf R2015.
- **Ältere Ausgabe:** „ACTIVITY“, Piatnik-Spiel Nr. 6004, „© 1990 by Piatnik, Wien“. Volltext-PDF bei [spiele4us.de](https://spiele4us.de/wp-content/uploads/2022/10/activity-original-gebraucht_g003500020.pdf). Im Folgenden **R1990** genannt.
- Ein offizielles PDF für Activity Original auf piatnik.com habe ich nicht gefunden; die Piatnik-PDFs aus der Suche gehörten zu anderen Activity-Varianten oder waren nicht lesbar.
- Begriffsklärung: In Activity Original heißt die Runde, in der alle mitraten, **„Offene Runde“**, nicht „Alle spielen“. Ausgelöst wird sie durch einen **rot gedruckten Begriff auf der Karte**, nicht durch ein Feld auf dem Plan (R2015).

## Was ist in der Schachtel? (Material, Sanduhr, Karten)

### Takeaway

R2015 listet: 2.640 Begriffe, 1 Spielplan, 1 Sanduhr, 4 Spielfiguren, 1 Spielregel; Papier und Bleistift bringt man selbst mit. Jede Karte trägt 6 Begriffe, die Karten liegen in drei Stapeln mit den Werten 3, 4 und 5. Die Laufzeit der Sanduhr nennt die Regel nicht; Händler sprechen von 60 Sekunden.

### Cited Findings

- Wörtlich R2015: „Spielinhalt: 2.640 Begriffe / 1 Spielplan / 1 Sanduhr / 4 Spielfiguren / 1 Spielregel / zusätzlich werden Papier und Bleistift benötigt“. Außerdem „für 3 bis 16 Spieler ab 12 Jahren“, „Autoren: Catty / Führer“. — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- Karten (R2015, wörtlich): „Die Zahlen auf der Rückseite der Karten weisen auf den Schwierigkeitsgrad der Begriffe hin. Generell enthalten 3er-Karten etwas leichtere, 4er-Karten mittelschwere und 5er-Karten eher knifflige Aufgaben. […] Die sechs Begriffe auf der Vorderseite sind mit Farben und Symbolen gekennzeichnet. Diese entsprechen den Farben und Symbolen der Felder auf dem Spielbrett.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- Spielplan (R2015): „drei Ablagefelder für die Karten“; die Karten werden nach der Rückseitenzahl sortiert, jeder Stapel gemischt und verdeckt auf die dafür vorgesehenen Rechtecke gelegt. — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- Sanduhr: R2015 sagt nur „Für jede Aufgabe gilt eine Zeitbegrenzung, die durch die Sanduhr bestimmt wird“, ohne Dauer. — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- Händlertext: jeder Begriff muss „innerhalb von 60 Sekunden“ erklärt werden; Spieldauer „60 Minuten“; Inhalt „2.640 Begriffe, 1 Spielplan, 1 Sanduhr, 4 Spielfiguren, 1 Spielregel“; EAN 9001890602825. — [alternate.de](https://www.alternate.de/Piatnik/Activity-Original-Partyspiel/html/product/1754826)
- Händlertexte nennen auch „mehr als 2.500 neue Begriffe“ und „neue Regeln“ für „diese neue Auflage“, ohne Jahr. — [fromaustria.com](https://fromaustria.com/en/piatnik/activity-original-1)
- R1990: „Spielinhalt: 550 Begriffskarten / 4 Spielfiguren / 1 Sanduhr / 1 Spielplan / 1 Spielregel“; „Jede Karte enthält 6 mit A–F gekennzeichnete Begriffe“; Karten gemischt „in mehreren Stapeln verdeckt neben das Spielfeld“, also **ohne** Sortierung nach 3/4/5. — [R1990](https://spiele4us.de/wp-content/uploads/2022/10/activity-original-gebraucht_g003500020.pdf)

### Inferences

- 2.640 Begriffe ÷ 6 Begriffe pro Karte = **440 Karten** (gerechnet, nirgends so gedruckt gefunden). Wie sie sich auf die Stapel 3/4/5 verteilen, ist offen.
- Für die Software: **60 Sekunden** als Standard-Timer sind gut vertretbar (Händlerangabe, deckt sich mit der verbreiteten Annahme einer Minuten-Sanduhr), sollten aber als einstellbarer Wert gebaut werden, weil die offizielle Regel keine Zahl nennt.

### Gaps

- Exakte Laufzeit der Sanduhr laut Hersteller: nicht gefunden.
- Anzahl der Karten pro Stapel (3/4/5): nicht gefunden.
- Ob es nach R2015 noch eine neuere Regelfassung gibt (Händler sprechen von „neuer Auflage“ und „neuen Regeln“, ohne Jahr): nicht geklärt. Die EAN der heute verkauften Schachtel passt zu R2015.

## Spielplan: Felder, Farben, Symbole, Sonderfelder

### Takeaway

R2015: eine Strecke mit **48 Feldern**, dazu Startfeld, Zielfeld und drei Kartenablagen. Jedes Feld hat eine **Farbe** (wählt einen der sechs Begriffe auf der Karte) und ein **Symbol** (wählt die Darstellungsart Zeichnen, Erklären oder Pantomime). Es gibt in R2015 keine Sonderfelder für „Alle spielen“ und keinen Zielbereich; die Offene Runde hängt am Kartenbegriff.

### Cited Findings

- Wörtlich R2015: „Der Spielplan zeigt eine Strecke mit 48 Feldern, ein Startfeld, ein Zielfeld und drei Ablagefelder für die Karten. Jedes Feld ist mit einer Farbe und einem Symbol gekennzeichnet. Die Farbe gibt an, welcher Begriff auf der jeweiligen Karte darzustellen ist. Das Symbol kennzeichnet die Darstellungsart (Zeichnen, Erklären, Pantomime).“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- Beispiel R2015: „Steht die Spielfigur eines Teams also auf einem gelben Feld mit dem Symbol für Zeichnen, muss der Begriff neben dem gelben Viereck auf der Karte gewählt und dieser Begriff gezeichnet werden. Wenn der Begriff selbst rot gedruckt ist, handelt es sich um eine ‚Offene Runde‘.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- **R1990 anders:** „Das Spielfeld besteht aus einer Bahn, die in 6 Bereiche zu je 8 Feldern unterteilt ist, dem roten Zielbereich und dem Zielfeld, das genau wie das Startfeld aus 4 farbigen Segmenten besteht.“ Die Bereiche A–F bestimmen den Begriff auf der Karte (A–F) und die Darstellungsart: „In den Bereichen A und D muß der Begriff gezeichnet werden“, „B und E … umschrieben“, „C und F … pantomimisch“. Am Start gilt Begriff „A“. — [R1990](https://spiele4us.de/wp-content/uploads/2022/10/activity-original-gebraucht_g003500020.pdf)

### Inferences

- In R2015 sind Farbe und Symbol **pro Feld** frei kombiniert, also nicht mehr an Abschnitte gebunden. Auf dem Coverfoto von R2015 sind sechs Feldfarben zu sehen (etwa Gelb, Blau, Magenta, Orange, Grün, Hellblau), Ziel mit Zielflagge. Das ist aus dem Bild abgelesen, nicht aus dem Text.
- Schwierigkeit hängt in R2015 **nicht** vom Abschnitt ab, sondern allein vom gewählten Stapel (3/4/5). In R1990 stand die Zugweite pro Begriff als Zahl in Klammern auf der Karte.
- Für die Software heißt das: Das Brett ist eine Liste von 48 Feldern mit je `(farbe, darstellungsart)`, plus Start (Index 0) und Ziel (Index 49).

### Gaps

- **Die genaue Folge der 48 Felder** (welche Farbe und welches Symbol an welcher Position) steht in keiner gefundenen Quelle. Für eine 1:1-Umsetzung müsste man einen echten Spielplan abfotografieren oder die Folge selbst festlegen (etwa gleichmäßig verteilt, ohne zwei gleiche Felder hintereinander).
- Wie viele der 48 Felder je Symbol (Zeichnen/Erklären/Pantomime) sind: nicht gefunden.

## Vorbereitung: Teams, Startspieler, Startposition

### Takeaway

Mehrere, möglichst gleich starke Teams mit **mindestens 2 Spielern**, maximal 4 Teams (4 Figuren). Alle Figuren starten auf dem Startfeld. Wer beginnt, legt die Regel nicht fest; das eröffnende Team bestimmt seinen ersten Darsteller, danach wechseln die Darsteller im Team reihum. Bei genau 3 Personen gilt eine eigene Regel.

### Cited Findings

- Wörtlich R2015: „Die Spieler bilden mehrere, möglichst zahlenmäßig gleich starke Teams. Die Mitglieder eines Teams sollten nebeneinander sitzen. Ein Team besteht aus mindestens 2 Spielern (für die Spielregeln für 3 Personen siehe nächste Seite).“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R2015: „Jedes Team wählt eine Spielfigur und stellt diese auf das Startfeld.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R2015: „Das Team, das das Spiel eröffnet, bestimmt einen Spieler als ersten ‚Darsteller‘. In den folgenden Runden wechseln sich die Spieler innerhalb des Teams als Darsteller reihum ab.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R2015: „Es wird im Uhrzeigersinn gespielt.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R1990: „Es können 2, 3 oder 4 Mannschaften von mindestens 2 Spielern teilnehmen“; jede Mannschaft stellt ihre Figur „auf das gleichfarbige Startfeld“. — [R1990](https://spiele4us.de/wp-content/uploads/2022/10/activity-original-gebraucht_g003500020.pdf)

### Inferences

- Höchstens 4 Teams folgt aus den 4 Spielfiguren (R2015) bzw. ausdrücklich aus R1990 („2, 3 oder 4 Mannschaften“).
- Wer anfängt, ist in R2015 nicht geregelt. Die Software kann das Startteam zufällig wählen oder wählen lassen.

### Gaps

- Keine Regel, wie das Startteam bestimmt wird.

## Spielzug: Darsteller, Punktwahl, Begriff, Darstellungsregeln

### Takeaway

Der Darsteller des aktiven Teams **wählt selbst einen Stapel (3, 4 oder 5)**, zieht die oberste Karte verdeckt und muss den Begriff in der **Farbe des Feldes** spielen, auf dem die eigene Figur steht, in der **Darstellungsart des Feldsymbols**. Solange die Figur auf dem Start steht, darf er einen Begriff der Karte frei wählen, muss aber die geforderte Darstellungsart verwenden. Rund 10 Sekunden einprägen, dann (außer in der Offenen Runde) die Karte den Gegnern zeigen und ablegen. Regelverstoß: das Team zieht nicht, das nächste Team ist dran.

### Cited Findings

- R2015: „Der Darsteller des ersten Teams wählt einen der Kartenstapel (3, 4 oder 5) und hebt die oberste Karte ab, und zwar so, dass seine Mitspieler die Vorderseite der Karte nicht lesen können.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R2015: „Im normalen Spielverlauf hat der Spieler jenen Begriff darzustellen, der der Farbe des Feldes entspricht, auf dem die Spielfigur seines Teams steht. Da am Spielanfang alle Figuren auf dem Startfeld stehen, darf jeder Spieler zunächst einen Begriff frei wählen, muss ihn aber in der geforderten Darstellungsart vermitteln. Dies gilt, solange die Spielfigur auf dem Startfeld steht.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R2015: „Der Darsteller prägt sich den Begriff ca. 10 Sekunden lang ein. Wenn keine ‚Offene Runde‘ gespielt wird, zeigt er den anderen Teams die Karte und legt sie ab.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- Zeichnen (R2015): „Der Begriff muss mit Bleistift gezeichnet werden. Der Darsteller darf weder sprechen noch gestikulieren, er darf jedoch seinen Mitspielern durch Kopfnicken zu erkennen geben, dass sie einen Teil des Begriffes richtig erraten haben. Die Zeichnung darf weder Buchstaben noch Zahlen enthalten.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- Erklären (R2015): „Der Begriff muss mit Worten umschrieben werden. Es darf dabei weder das Wort selbst noch Teile davon noch abgeleitete Formen verwendet werden.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- Pantomime (R2015): „Der Darsteller darf dabei weder sprechen, noch irgendwelche Geräusche machen, noch Gegenstände im Zimmer heranziehen oder auf sie zeigen. Er darf jedoch auf eigene Körperteile zeigen.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- Verstoß (R2015): „Achtung: Missachtet ein Spieler diese Regeln, darf sein Team nicht weiterziehen, und das nächste Team kommt an die Reihe.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- **R1990 strenger:** Verstoß heißt „3 Felder zurückziehen“, dann ist das nächste Team dran. Außerdem: „Bei keiner der Darstellungsarten darf der Darsteller auf die Rufe seiner Mannschaftskollegen reagieren, es sei denn, die richtige Antwort wurde gegeben.“ (In R2015 ist beim Zeichnen Kopfnicken bei Teilerfolg ausdrücklich erlaubt.) — [R1990](https://spiele4us.de/wp-content/uploads/2022/10/activity-original-gebraucht_g003500020.pdf)
- Vor Spielbeginn vereinbaren, wie genau geraten werden muss, „ob zum Beispiel für ‚Tierliebhaber‘ auch ‚Tierfreund‘ genügt“ (R2015 und R1990 gleichlautend). — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- Spieltipp R2015: Begriffe bestehen „aus mindestens 2 Worten“; man darf sie in Teilen darstellen und anzeigen, welchen Teil man gerade spielt (beim Zeichnen etwa mit einer Trennlinie, beim Erklären durch Sagen, bei Pantomime mit einem bzw. zwei Fingern). — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R1990: Begriff A–F nach Bereich der Figur; keine Stapelwahl; die Zugweite steht „in Klammern gesetzte Zahl nach dem Begriff“. — [R1990](https://spiele4us.de/wp-content/uploads/2022/10/activity-original-gebraucht_g003500020.pdf)

### Inferences

- Der Punktwert wird also **vor dem Ziehen** gewählt, und zwar vom Darsteller (R2015 sagt „Der Darsteller … wählt“). Es gibt keine Einschränkung, welchen Wert man wählen darf, auch nicht im Endspurt.
- Die Rotation der Darsteller passiert pro Team, nicht global: Team A Spieler 1, Team B Spieler 1, …, dann Team A Spieler 2 usw.
- Die Regelaufsicht (Zeit, Verstöße) liegt bei den gegnerischen Teams; in der Software heißt das: ein „Verstoß“-Knopf, der den Zug ohne Bewegung beendet.

### Gaps

- Ob der Darsteller bei Zeichnen auch einen Teil durch Kopfnicken bestätigen darf, wenn er Begriffe teilt: nur für „Teil des Begriffes“ geregelt; feinere Regeln fehlen.

## Wertung und Bewegung

### Takeaway

Erraten in der Zeit: Figur zieht um den **Kartenwert (3, 4 oder 5)**. Nicht erraten: Figur bleibt stehen. Danach ist das nächste Team (im Uhrzeigersinn) dran. Landet eine ziehende Figur auf einem besetzten Feld, wird die dort stehende Figur **ein Feld zurück** gesetzt („Schlagen“).

### Cited Findings

- R2015: „Gelingt es dem Team, den Begriff innerhalb der vorgegebenen Zeit zu erraten, darf es seine Spielfigur um die dem Kartenwert entsprechende Anzahl von Feldern weiterziehen. Wird der Begriff nicht erraten, bleibt die Spielfigur stehen. Danach ist das nächste Team an der Reihe.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- Schlagen (R2015, wörtlich): „Wenn ein Team einen Begriff erraten hat und mit seiner Spielfigur weiterzieht, kann es vorkommen, dass es auf einem Feld landet, das bereits von der Spielfigur eines anderen Teams besetzt ist. In diesem Fall muss die Spielfigur, die das Feld besetzt, um ein Feld zurück. Das Schlagen ist nur beim Weiterziehen nach Erraten eines Begriffes möglich, also nicht, wenn eine Figur zurückversetzt wird (in solchen Fällen dürfen zwei Figuren auf einem Feld stehen).“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R2015 Spieltipp: Durch die Wahl des Kartenwerts kann man gezielt auf ein besetztes Feld ziehen und so einen Gegner zurückversetzen. — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R2015 Spieltipp (Hausregel-Option): „Die Spieldauer lässt sich verkürzen bzw. verlängern, indem man vor dem Spiel vereinbart, die Kartenwerte um 1 oder 2 zu erhöhen bzw. zu verringern.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R1990 kennt kein Schlagen. — [R1990](https://spiele4us.de/wp-content/uploads/2022/10/activity-original-gebraucht_g003500020.pdf)
- Ein Händlertext behauptet, ein nicht erratener Begriff werde „an das nächste Team weitergegeben“. Das steht so **nicht** in R2015 (dort zieht das nächste Team eine eigene Karte) und gilt hier als Werbetext, nicht als Regel. — [fromaustria.com](https://fromaustria.com/en/piatnik/activity-original-1)

### Inferences

- Schlagen wirkt in R2015 nur auf die Figur, die auf dem **Landefeld** steht, nicht auf überholte Figuren. Eine zurückgesetzte Figur kann auf einem besetzten Feld landen, ohne Kettenreaktion.
- Auf dem Startfeld kann vermutlich nicht geschlagen werden (man zieht ja nie auf den Start); ein Schlag vom ersten Feld 1 zurück führt auf den Start. Das ist abgeleitet, nicht geregelt.
- Ob auf dem Zielfeld geschlagen wird, ist irrelevant, weil das Erreichen des Ziels das Spiel beendet.

### Gaps

- Keine Regel, ob mehrere Figuren auf dem Startfeld beim Zurücksetzen Sonderfälle auslösen (praktisch irrelevant).

## Offene Runde (rot gedruckter Begriff) = „Alle spielen“

### Takeaway

Ist der zu spielende Begriff **rot gedruckt**, spielen alle mit. Der Darsteller zeigt die Karte niemandem. Errät das **eigene Team**: +6 Felder. Errät ein **anderes Team**: dieses +4, das Team des Darstellers +2; landen beide Figuren dabei auf demselben Feld, wird nicht geschlagen. Der Kartenwert 3/4/5 zählt in der Offenen Runde nicht.

### Cited Findings

- R2015 (wörtlich): „Ist ein Begriff rot gedruckt, so wird diese Aufgabe als ‚Offene Runde‘ gespielt. In diesem Fall darf der Darsteller die gezogene Karte niemandem zeigen (die Einhaltung der Regeln wird kontrolliert), denn alle am Spiel Beteiligten dürfen mit raten – nicht nur das Team des Darstellers.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R2015: „Gelingt es einem Spieler eines anderen Teams, den Begriff zu erraten, darf sein Team um 4 Felder weiterziehen. Das Team des Darstellers darf um 2 Felder weiterziehen. Sollten in diesem Fall beide Spielfiguren auf demselben Feld landen, gilt das Schlagen nicht.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R2015: „Errät ein Mitglied des Teams des Darstellers den Begriff, zieht dieses Team mit ihrer Figur 6 Felder weiter.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R2015: „Eine ‚Offene Runde‘ gibt es auf allen Karten, der auf der Rückseite aufgedruckte Punktewert zählt für offene Runden nicht.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- **R1990 anders:** Offene Runde, wenn hinter dem Begriff die Zahl 6 steht; „Die Mannschaft, die den Begriff als erste errät, zieht 6 Felder weiter.“ Kein Bonus für das Darsteller-Team, wenn ein anderes Team errät. — [R1990](https://spiele4us.de/wp-content/uploads/2022/10/activity-original-gebraucht_g003500020.pdf)

### Inferences

- „Eine Offene Runde gibt es auf allen Karten“ heißt: Jede Karte hat genau einen (oder mindestens einen) rot gedruckten Begriff. Ob die Offene Runde stattfindet, hängt davon ab, ob die Feldfarbe genau diesen Begriff trifft. Die Häufigkeit steuert also das Kartendesign.
- Auf dem Startfeld (freie Begriffswahl) kann der Darsteller wohl auch den roten Begriff wählen; dann gilt die Offene Runde. Nicht ausdrücklich geregelt.
- Errät niemand in der Zeit: keine Bewegung für irgendein Team (folgt aus der allgemeinen Regel, nicht ausdrücklich für die Offene Runde formuliert).
- Ob bei +6 für das eigene Team Schlagen gilt: R2015 schließt das Schlagen nur für den Fall „beide Figuren auf demselben Feld“ (4/2-Fall) aus. Im 6er-Fall und beim 4er-Zug des fremden Teams auf ein drittes, besetztes Feld gilt das normale Schlagen vermutlich weiter.
- Für die Software: In welcher Reihenfolge die 4- und 2-Züge ausgeführt werden, ist ungeregelt und kann bei Schlägen auf Felder dritter Teams einen Unterschied machen.

### Gaps

- Was gilt, wenn mehrere Spieler verschiedener Teams gleichzeitig richtig rufen: nicht geregelt.
- Ob in der Offenen Runde die Darstellungsart des Feldes gilt: der Text sagt es nicht ausdrücklich, aber der Begriff wird über die Feldfarbe bestimmt, also gilt wohl auch das Feldsymbol.

## Zeitlimit und Zeitablauf

### Takeaway

Eine Sanduhrrunde pro Aufgabe, überwacht von den gegnerischen Teams. Läuft die Zeit ab, ohne dass geraten wurde: Figur bleibt stehen, nächstes Team. Dauer laut Händler 60 Sekunden, nicht in der Regel.

### Cited Findings

- R2015: „Für jede Aufgabe gilt eine Zeitbegrenzung, die durch die Sanduhr bestimmt wird. Dies wird von den Mitspielern der gegnerischen Teams kontrolliert. Sie überwachen auch die Einhaltung der Regeln.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R2015: „Wird der Begriff nicht erraten, bleibt die Spielfigur stehen. Danach ist das nächste Team an der Reihe.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- Händler: „innerhalb von 60 Sekunden“. — [alternate.de](https://www.alternate.de/Piatnik/Activity-Original-Partyspiel/html/product/1754826)
- Einprägezeit vor dem Start: „ca. 10 Sekunden“ (R2015 und R1990). — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)

### Inferences

- Die Software sollte zwei Phasen haben: Einprägen (~10 s, ohne Sanduhr) und Darstellen (Sanduhr, Standard 60 s).

### Gaps

- Herstellerangabe zur Sanduhrdauer fehlt.

## Spielende und Endspurt

### Takeaway

R2015: Es gewinnt das Team, das **als erstes das Zielfeld erreicht oder darüber hinaus zieht**. Kein exaktes Einwürfeln, keine Schlussaufgabe, keine Pflicht-Punktzahl. R1990 hatte dagegen einen roten Zielbereich und eine zweistufige Schlussaufgabe.

### Cited Findings

- R2015 (wörtlich): „Es gewinnt das Team, das mit seiner Spielfigur als erstes das Zielfeld erreicht bzw. darüber hinaus zieht.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R2015 Spielziel: „Durch Erraten der dargestellten Begriffe das Zielfeld erreichen.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- **R1990:** Spielziel „das Zielfeld zu erreichen und dort die Schlußaufgabe zu lösen“. Erreicht eine Figur den roten Zielbereich, „verfallen überzählige Punkte“; in der nächsten Runde versucht das Team die Schlussaufgabe: Darsteller wählt einen Buchstaben A–F, zieht eine Karte, spielt sie als Offene Runde. Errät das eigene Team zuerst, zieht derselbe Darsteller eine weitere Karte, und die **anderen Teams bestimmen den Begriff**; diesen muss nur das eigene Team erraten. Gelingt das, hat das Team gewonnen. Errät ein anderes Team die Offene Runde, zieht es die „gegebene Anzahl von Feldern“ weiter; das Zielteam versucht es in der nächsten Runde erneut. — [R1990](https://spiele4us.de/wp-content/uploads/2022/10/activity-original-gebraucht_g003500020.pdf)

### Inferences

- In R2015 ist Feld 48 + Ziel = Position 49; jeder Zug, der Position ≥ 49 erreicht, gewinnt sofort. Da die Offene Runde zwei Teams gleichzeitig bewegen kann (4 und 2), könnten theoretisch zwei Teams im selben Zug das Ziel erreichen. R2015 regelt diesen Gleichstand nicht; naheliegend ist, dass das ratende Team (4 Felder) gewinnt, weil es den Begriff erraten hat. Das ist eine Annahme.

### Gaps

- Gleichstandsregel (zwei Teams erreichen im selben Zug das Ziel): nicht geregelt.

## Sonderregel für 3 Personen

### Takeaway

Bei genau drei Spielern spielt jeder für sich, **jede Runde ist eine Offene Runde**; errät ein Mitspieler, ziehen Darsteller und Rater beide um den Kartenwert. Kein Schlagen.

### Cited Findings

- R2015: „Jeder Spieler wählt eine Spielfigur und setzt diese auf das Startfeld. Beim Spiel für drei Personen werden nur ‚Offene Runden‘ gespielt, unabhängig davon, [ob der] Begriff rot oder schwarz gedruckt ist. Der Spieler, der an der Reihe ist, versucht seinen beiden Mitspielern den Begriff zu übermitteln.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R2015: „Wird der Begriff erraten, so dürfen sowohl der Darsteller als auch der Spieler, der den Begriff erraten hat, ihre Spielfiguren um den auf der Kartenrückseite angegebenen Wert weiterziehen. Errät keiner der beiden Mitspieler den dargestellten Begriff, kommt der nächste Spieler an die Reihe. […] Das Schlagen entfällt beim Spiel mit 3 Personen.“ — [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)
- R1990 gleiche Grundidee, aber mit „Reimwort“-Sonderfall und eigener Schlussaufgabe (linker Nachbar stellt dem dritten Spieler den schwierigsten Begriff einer Karte dar; gelingt es nicht, gewinnt der Spieler im Ziel). — [R1990](https://spiele4us.de/wp-content/uploads/2022/10/activity-original-gebraucht_g003500020.pdf)

### Inferences

- Im 3er-Spiel zählt der Kartenwert **auch bei rot gedruckten Begriffen**, weil dort nur der Rückseitenwert genannt wird und die 4/2/6-Regel nicht erwähnt ist.

### Gaps

- Keine.

## Unterschiede zwischen den Ausgaben (Übersicht)

### Takeaway

Die heutige Ausgabe (R2015) ist deutlich einfacher als R1990: Stapelwahl 3/4/5 statt fester Zahlen, Feldfarbe+Symbol statt Bereiche A–F, Offene Runde über rote Begriffe mit 6/4/2, Schlagen, Ziel ohne Schlussaufgabe, keine Kette/Reim-Aufgaben, milderer Verstoß.

### Cited Findings

- Kette und Reim gibt es nur in R1990: „Zwei weitere Aufgaben treten gelegentlich in allen 6 Bereichen auf: ‚KETTE‘ und ‚REIM‘“. KETTE: Wortkette über zusammengesetzte Wörter, je etwa 5 Sekunden pro Spieler, ohne Sanduhr; das Team mit dem letzten gültigen Wort zieht 4 Felder. REIM: Darsteller und ein Teamkollege dichten einen Zweizeiler, der zweite muss das Reimwort finden; Erfolg = 5 Felder. — [R1990](https://spiele4us.de/wp-content/uploads/2022/10/activity-original-gebraucht_g003500020.pdf)
- R1990 Spieltipp: Spiel zu dritt verlängern, indem man „die Zahl der zu ziehenden Felder jeweils um 2 Punkte verringern“ kann; R2015: Kartenwerte um 1 oder 2 erhöhen bzw. verringern. — [R1990](https://spiele4us.de/wp-content/uploads/2022/10/activity-original-gebraucht_g003500020.pdf), [R2015](https://www.spielezar.ch/modules/genzo_zar/views/pdf/spielregeln-activity-original.pdf)

| Aspekt          | R1990 (Nr. 6004)                                   | R2015 (Nr. 602825, aktuell)                                             |
| --------------- | -------------------------------------------------- | ----------------------------------------------------------------------- |
| Karten          | 550 Karten, Begriffe A–F, gemischt                 | 2.640 Begriffe, Stapel 3/4/5                                            |
| Plan            | 6 Bereiche à 8 Felder, roter Zielbereich           | 48 Felder, jedes mit Farbe + Symbol                                     |
| Begriff         | nach Bereich (A–F), Start = A                      | nach Feldfarbe; auf dem Start frei wählbar                              |
| Darstellungsart | A/D zeichnen, B/E erklären, C/F Pantomime          | Symbol des Feldes                                                       |
| Zugweite        | Zahl in Klammern hinter dem Begriff                | gewählter Stapelwert 3/4/5                                              |
| Offene Runde    | Zahl 6 hinter dem Begriff; erstes ratendes Team +6 | roter Begriff; eigenes Team +6, sonst fremdes +4 und Darsteller-Team +2 |
| Verstoß         | 3 Felder zurück                                    | kein Zug                                                                |
| Schlagen        | nein                                               | ja, 1 Feld zurück                                                       |
| Sonderaufgaben  | Kette, Reim                                        | keine                                                                   |
| Ziel            | Zielbereich + Schlussaufgabe                       | Ziel erreichen oder überschreiten                                       |

### Inferences

- Für eine 1:1-Umsetzung von „Activity Original“ ist R2015 die maßgebliche Fassung; R1990-Elemente höchstens als optionaler „Klassik-Modus“.

### Gaps

- Ob es zwischen 1990 und 2002 bzw. zwischen 2002 und 2015 weitere abweichende Regelfassungen gab: keine Quelle gefunden. R2015 trägt „© 2002, 2015“, was auf unveränderte Kernregeln seit 2002 hindeutet, aber nicht belegt ist.

// The rules page text, after Activity Original (Piatnik, rulebook 2015), see docs/CONCEPT.md.
// German only, like the cards: another language would not make the game playable.
import {
  Anchor,
  Footprints,
  Layers,
  ListChecks,
  Megaphone,
  Scale,
  SlidersHorizontal,
  Swords,
  Target,
  Trophy,
  UserRound,
  Users
} from '@lucide/vue'
import type { Component } from 'vue'
import type { Presentation } from '@/types/game.type'

export interface RuleSection {
  id: string
  title: string
  icon: Component
  intro?: string
  /** A real sequence, shown numbered. */
  steps?: string[]
  /** Takes the full row of the grid. */
  isWide?: boolean
  points?: string[]
}

export interface PresentationRule {
  forbidden: string[]
  allowed: string[]
}

export const RULES_INTRO =
  'Krakel folgt dem Brettspiel Activity Original von Piatnik, Spielregel von 2015.'

export const GOAL_SECTION: RuleSection = {
  id: 'goal',
  title: 'Worum es geht',
  icon: Target,
  intro:
    'Eine Person stellt einen Begriff dar, das eigene Team rät. Wer richtig rät, zieht die Figur weiter. Das erste Team im Ziel gewinnt.',
  points: [
    'Dargestellt wird durch Zeichnen, Erklären oder Pantomime. Das Feld, auf dem eure Figur steht, lässt euch zwei davon zur Wahl.',
    'Zwischen Start und Ziel liegen 48 Felder.'
  ]
}

export const SETUP_SECTION: RuleSection = {
  id: 'setup',
  title: 'Vorbereitung',
  icon: Users,
  points: [
    'Bildet 2 bis 4 Teams, möglichst gleich groß. Jedes Team braucht mindestens 2 Leute.',
    'Seid ihr genau zu dritt, spielt jeder für sich. Das steht weiter unten.',
    'Alle Figuren stehen am Anfang auf dem Startfeld.',
    'Wer anfängt, entscheidet der Zufall, oder ihr legt ein Team fest.',
    'Macht vorher aus, wie genau geraten werden muss. Zählt zum Beispiel „Tierfreund“ für „Tierliebhaber“?'
  ]
}

export const VALUES_SECTION: RuleSection = {
  id: 'values',
  title: 'Kartenwerte',
  icon: Layers,
  intro:
    'Den Stapel wählt ihr vor dem Ziehen. Mit dem passenden Wert könnt ihr gezielt auf ein besetztes Feld ziehen.',
  points: ['3: eher leichte Begriffe', '4: mittelschwere Begriffe', '5: knifflige Begriffe']
}

export const TURN_SECTION: RuleSection = {
  id: 'turn',
  title: 'Ein Zug, Schritt für Schritt',
  icon: Footprints,
  isWide: true,
  steps: [
    'Das Team am Zug bestimmt beim ersten Mal, wer darstellt. Danach wechselt ihr im Team reihum.',
    'Wer darstellt, wählt einen Stapel: 3, 4 oder 5. Die Zahl ist der Wert der Karte.',
    'Auf jeder Karte stehen sechs Begriffe, je zwei zum Zeichnen, Erklären und Vorspielen. Jedes Feld zeigt zwei Symbole: Von den vier Begriffen dazu sucht sich einen aus, wer darstellt.',
    'Steht eure Figur noch auf dem Start, habt ihr alle sechs Begriffe zur Wahl. Das Symbol neben dem Begriff sagt, wie er dargestellt wird.',
    'Den Begriff sieht, wer darstellt: Knopf gedrückt halten, alle anderen schauen weg. In einer normalen Runde dürfen die anderen Teams ihn danach auch ansehen, um die Regeln zu prüfen.',
    '25 Sekunden zum Aussuchen und Einprägen. Danach läuft die Sanduhr von selbst los, und wer nichts gewählt hat, bekommt einen zufälligen Begriff. Wie lange, stellt ihr für Zeichnen, Erklären und Pantomime einzeln ein, auch im Spielmenü.',
    'Erraten in der Zeit: Eure Figur zieht so viele Felder, wie die Karte wert ist.',
    'Nicht erraten: Die Figur bleibt stehen.',
    'Regel gebrochen: Die Figur bleibt stehen, auch wenn noch richtig geraten wird.',
    'Dann ist das nächste Team dran.'
  ]
}

export const PRESENTATION_INTRO =
  'Die anderen Teams achten auf Zeit und Regeln. Die meisten Begriffe haben zwei Teile, etwa „Ohrwurm“. Ihr dürft die Teile einzeln darstellen und zeigen, welcher gerade dran ist.'

export const PRESENTATION_RULES: Record<Presentation, PresentationRule> = {
  draw: {
    forbidden: ['Sprechen', 'Gesten', 'Buchstaben und Zahlen in der Zeichnung'],
    allowed: [
      'Nicken, wenn ein Teil des Begriffs richtig geraten ist',
      'Eine Trennlinie, um die Wortteile zu zeigen',
      'Gezeichnet wird auf Papier oder auf dem Zeichenblatt im Spiel'
    ]
  },
  explain: {
    forbidden: [
      'Das Wort selbst',
      'Teile des Wortes',
      'Abgeleitete Formen, etwa „riesig“ für „Riese“'
    ],
    allowed: ['Sagen, welcher Wortteil gerade dran ist', 'Gesten beim Erklären']
  },
  mime: {
    forbidden: [
      'Sprechen',
      'Geräusche jeder Art',
      'Gegenstände im Raum benutzen oder auf sie zeigen'
    ],
    allowed: [
      'Auf eigene Körperteile zeigen',
      'Mit einem oder zwei Fingern zeigen, welcher Wortteil dran ist'
    ]
  }
}

export const MORE_SECTIONS: RuleSection[] = [
  {
    id: 'open',
    title: 'Offene Runde',
    icon: Megaphone,
    intro:
      'Ist der Begriff auf der Karte rot, raten alle mit, nicht nur das eigene Team. Den Begriff sieht nur, wer darstellt.',
    points: [
      'Rät das eigene Team: 6 Felder vor.',
      'Rät ein anderes Team: Es zieht 4 Felder, das Team am Zug zieht 2. Diese beiden schlagen sich dabei nicht.',
      'Der Wert der Karte zählt in der offenen Runde nicht.',
      'Rät niemand, bleiben alle stehen.'
    ]
  },
  {
    id: 'knock',
    title: 'Schlagen',
    icon: Swords,
    points: [
      'Landet eure Figur auf einem Feld, auf dem schon eine andere steht, muss die andere ein Feld zurück.',
      'Das gilt nur beim Vorwärtsziehen. Eine Figur, die zurück muss, schlägt niemanden. Dann stehen eben zwei Figuren auf einem Feld.'
    ]
  },
  {
    id: 'events',
    title: 'Ereignisfelder',
    icon: Anchor,
    intro:
      'Die gibt es bei Activity nicht, sie sind eine Erfindung von Krakel. Sechzehn Felder tragen ein Ereignis: Grüner Kreis hilft euch, rote Raute schadet euch. Es wirkt, wenn eure Figur in eurem Zug dort stehen bleibt.',
    points: [
      'Gut, Strömung: Ihr treibt zwei Felder vor.',
      'Gut, Rückenwind: Ihr segelt vier Felder vor.',
      'Gut, Flaschenpost: Euer nächster Begriff ist eine offene Runde.',
      'Gut, Flut: Beim nächsten Zug zählt euer Kartenwert doppelt.',
      'Gut, Windstille: Beim nächsten Zug habt ihr die anderthalbfache Zeit.',
      'Gut, Hai: Ihr tauscht den Platz mit dem Team, das vorn liegt. Liegt ihr selbst vorn, passiert nichts.',
      'Schlecht, Strudel: Ihr müsst zwei Felder zurück.',
      'Schlecht, Sturm: Ihr müsst vier Felder zurück.',
      'Schlecht, Ebbe: Beim nächsten Zug habt ihr nur die halbe Zeit.',
      'Schlecht, Anker: Beim nächsten Zug zählt euer Kartenwert nur halb, aufgerundet.',
      'Pro Zug wirkt höchstens ein Ereignis. Landet ihr nach einem Rückwurf gleich wieder auf demselben Feld, bleibt es diesmal ruhig. Andere Felder wirken ganz normal.',
      'Wer geschlagen wird und dabei auf einem Ereignisfeld landet, löst nichts aus, und ins Ziel trägt euch kein Ereignis.'
    ]
  },
  {
    id: 'win',
    title: 'Gewinnen',
    icon: Trophy,
    intro:
      'Gewonnen hat das Team, das als erstes das Ziel erreicht oder darüber hinaus zieht. Genau treffen muss man nicht.'
  },
  {
    id: 'solo',
    title: 'Zu dritt',
    icon: UserRound,
    points: [
      'Jeder spielt für sich, mit einer eigenen Figur.',
      'Jede Runde ist eine offene Runde, egal ob der Begriff rot ist.',
      'Rät jemand richtig, ziehen beide um den Wert der Karte: wer dargestellt hat und wer geraten hat.',
      'Zu dritt wird nicht geschlagen.'
    ]
  },
  {
    id: 'house',
    title: 'Hausregel: Kartenwerte ändern',
    icon: SlidersHorizontal,
    intro:
      'Die Anleitung schlägt vor, alle Kartenwerte um 1 oder 2 zu erhöhen oder zu senken. Höhere Werte machen das Spiel kürzer, niedrigere länger. Das stellt ihr vor dem Spiel unter Einstellungen ein.'
  },
  {
    id: 'choice',
    title: 'Hausregel: Auswahl auf jedem Feld',
    icon: ListChecks,
    intro:
      'In der Anleitung gibt das Feld genau einen Begriff vor. Bei Krakel habt ihr auf jedem Feld vier zur Wahl, damit niemand an einem unbekannten Wort hängen bleibt.'
  },
  {
    id: 'decided',
    title: 'Was die Anleitung offen lässt',
    icon: Scale,
    intro: 'Für diese Fälle sagt die Anleitung nichts. So macht es Krakel:',
    points: [
      'Erreichen in einer offenen Runde zwei Teams gleichzeitig das Ziel, gewinnt das Team, das geraten hat. Es zieht zuerst.',
      'Wählt niemand ein Startteam, entscheidet der Zufall.',
      'Wer den roten Begriff wählt, spielt eine offene Runde.',
      'Wird in einer offenen Runde eine Regel gebrochen, zieht niemand.'
    ]
  }
]

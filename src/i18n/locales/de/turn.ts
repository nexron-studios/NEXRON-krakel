export default {
  team_turn: '{team} ist dran',
  presenter_is: '{name} stellt dar',
  presenter_pick: 'Wer stellt dar?',
  field_label: 'Euer Feld',
  field_start: 'Startfeld: freie Wahl',
  instruction: 'Wer darstellt, kommt an den Bildschirm. Alle anderen schauen weg.',
  stack_heading: 'Stapel wählen',
  stack_aria: 'Stapel {stack}, {difficulty}, zählt {value} Felder',
  stack_counts: 'zählt {value}',
  difficulty: {
    3: 'leichter',
    4: 'mittel',
    5: 'knifflig'
  },
  key_enter: 'Enter',
  hold: {
    label: 'Gedrückt halten zum Ansehen',
    space: 'Leertaste',
    keys: 'halten geht auch',
    look_away: 'Alle außer {name} schauen weg.',
    look_away_open: 'Offene Runde: nur {name} schaut hin.',
    drawn: 'Der Zufall hat gezogen. {name} schaut nach, alle anderen schauen weg.',
    check: 'Begriff prüfen',
    check_hint: 'Die Gegner dürfen nachsehen. {team} schaut weg.',
    pick_hint: 'Halten, auf einen Begriff ziehen und loslassen. Oder beim Halten 1 bis {n} drücken.'
  },
  open: {
    title: 'Offene Runde: alle raten mit',
    hint: 'Euer Team errät es: +6. Ein anderes Team errät es: +4 für sie, +2 für euch.',
    solo_hint: 'Wer es errät, zieht mit dem Darsteller zusammen vor.',
    term_badge: 'Roter Begriff'
  },
  rules: {
    forbidden: 'Verboten',
    allowed: 'Erlaubt',
    draw: {
      forbidden: 'Sprechen, Gesten, Buchstaben und Zahlen',
      allowed: 'Nicken bei Teiltreffern, eine Trennlinie für Wortteile'
    },
    explain: {
      forbidden: 'Das Wort selbst, Teile davon und abgeleitete Formen',
      allowed: 'Sagen, welchen Wortteil du gerade erklärst'
    },
    mime: {
      forbidden: 'Sprechen, Geräusche, Gegenstände im Raum benutzen oder darauf zeigen',
      allowed: 'Auf eigene Körperteile zeigen, Wortteile mit den Fingern anzeigen'
    }
  },
  memorize: {
    countdown: 'Noch {n} Sekunde, dann läuft die Uhr. | Noch {n} Sekunden, dann läuft die Uhr.',
    /** Without a pick, a random term of the field is drawn when the memorize time runs out. */
    pick_first:
      'Wähl einen Begriff. In {n} Sekunde entscheidet der Zufall. | Wähl einen Begriff. In {n} Sekunden entscheidet der Zufall.',
    go: 'Los'
  },
  act: {
    seconds_aria: 'Noch {n} Sekunde | Noch {n} Sekunden',
    time_up: 'Zeit ist um',
    paused: 'Pause',
    pause: 'Pausieren',
    resume: 'Weiter',
    judge_heading: 'Wie lief es?',
    judge_heading_open: 'Wer hat es erraten?'
  },
  judge: {
    guessed: 'Erraten (+{n})',
    missed: 'Nicht erraten',
    foul: 'Regel gebrochen',
    open_own: 'Eigenes Team (+{n})',
    open_other: '{team} (+{n}, ihr +{m})',
    nobody: 'Niemand',
    solo_guessed: '{name} hat erraten (beide +{n})'
  },
  result: {
    headline: {
      guessed: 'Erraten!',
      missed: 'Nicht erraten',
      foul: 'Regel gebrochen'
    },
    term_was: 'Der Begriff war',
    moved: '{team} zieht {n} Feld vor. | {team} zieht {n} Felder vor.',
    knocked: '{team} muss ein Feld zurück.',
    stays: '{team} bleibt stehen.',
    next: 'Nächstes Team',
    auto_next: 'Weiter in {n} Sekunde | Weiter in {n} Sekunden'
  }
}

export default {
  mode: 'Spielart',
  mode_board: 'Spielbrett',
  mode_rounds: 'Runden',
  mode_board_hint:
    'Nach den Regeln von Activity: Ihr zieht übers Brett, wer zuerst im Ziel ist, gewinnt.',
  mode_rounds_hint:
    'Jedes Team stellt pro Runde einmal so viele Begriffe dar wie möglich, jeder erratene zählt einen Punkt. Runde 1 wird erklärt, Runde 2 pantomimisch, Runde 3 gezeichnet.',
  round_count: 'Anzahl Runden',
  locked_hint: 'Ändern geht erst nach diesem Spiel.',

  round_of: 'Runde {n} von {total}',
  round_n: 'Runde {n}: {presentation}',
  schedule: 'Ablauf der Runden',
  standings: 'Punktestand',
  points_unit: 'Punkt | Punkte',
  team_done: 'war dran',
  team_active: 'ist dran',
  team_waiting: 'kommt noch',
  place: '{n}.',

  ready: {
    instruction:
      'In {n} Sekunden so viele Begriffe wie möglich: Jeder erratene zählt einen Punkt, Überspringen kostet nur Zeit.',
    go: 'Los'
  },
  act: {
    guessed_label: 'Erraten',
    skipped_label: 'Übersprungen',
    guessed_count: 'Noch nichts erraten | {n} erraten | {n} erraten',
    guess: 'Erraten',
    skip: 'Überspringen',
    end: 'Zug beenden',
    key_skip: 'S',
    time_up_hint: 'Zählt der letzte Begriff noch? Dann Erraten, sonst Zug beenden.'
  },
  result: {
    headline: 'Keine Punkte für {team} | {n} Punkt für {team} | {n} Punkte für {team}',
    guessed: 'Erraten',
    skipped: 'Übersprungen',
    fix_hint: 'Falsch getippt? Tippt einen Begriff an, dann wechselt er die Liste.',
    move_to_skipped: '{term} zu Übersprungen verschieben',
    move_to_guessed: '{term} zu Erraten verschieben',
    none_guessed: 'Nichts erraten',
    none_skipped: 'Nichts übersprungen',
    none_hint: 'Hier landen Begriffe, die ihr antippt.',
    to_end: 'Zum Ergebnis'
  },
  end: {
    tie_title: 'Unentschieden!',
    tie_hint: '{teams} liegen gleichauf.',
    ranking: 'Endstand'
  }
}

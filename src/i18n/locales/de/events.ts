// Event fields on the board: names, what happened on landing, and the effect on the next turn.
export default {
  name: {
    current: 'Strömung',
    wind: 'Rückenwind',
    storm: 'Sturm',
    calm: 'Windstille',
    anchor: 'Anker',
    whirlpool: 'Strudel',
    bottle: 'Flaschenpost',
    flood: 'Flut',
    ebb: 'Ebbe',
    shark: 'Hai'
  },
  landed: {
    current: '{team} treibt zwei Felder vor.',
    wind: '{team} segelt vier Felder vor.',
    storm: '{team} wird vier Felder zurückgeworfen.',
    calm: 'Beim nächsten Zug hat {team} die anderthalbfache Zeit.',
    anchor: 'Beim nächsten Zug zählt der Kartenwert für {team} nur halb.',
    whirlpool: '{team} wird zwei Felder zurückgezogen.',
    bottle: 'Der nächste Begriff von {team} ist eine offene Runde. Alle raten mit.',
    flood: 'Beim nächsten Zug zählt der Kartenwert für {team} doppelt.',
    ebb: 'Beim nächsten Zug hat {team} nur die halbe Zeit.',
    shark: '{team} tauscht den Platz mit {leader}.',
    shark_leading: '{team} liegt schon vorn. Der Hai zieht weiter.'
  },
  effect: {
    bottle: 'Offene Runde',
    flood: 'Doppelter Wert',
    ebb: 'Halbe Zeit',
    calm: 'Mehr Zeit',
    anchor: 'Halber Wert'
  },
  hint: {
    bottle: 'Dieser Begriff ist eine offene Runde. Alle raten mit.',
    flood: 'Der Kartenwert zählt diesmal doppelt.',
    ebb: 'Diesmal habt ihr nur die halbe Zeit.',
    calm: 'Diesmal habt ihr die anderthalbfache Zeit.',
    anchor: 'Der Kartenwert zählt diesmal nur halb, aufgerundet.'
  }
}

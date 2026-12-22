import draw from '@/i18n/locales/de/draw'
import events from '@/i18n/locales/de/events'
import game from '@/i18n/locales/de/game'
import global from '@/i18n/locales/de/global'
import lan from '@/i18n/locales/de/lan'
import play from '@/i18n/locales/de/play'
import rounds from '@/i18n/locales/de/rounds'
import rules from '@/i18n/locales/de/rules'
import setup from '@/i18n/locales/de/setup'
import turn from '@/i18n/locales/de/turn'

// One file per feature namespace, so parallel work on two screens never edits the same file.
export default {
  app: {
    name: 'Krakel'
  },
  errors: {
    unexpected: 'Da ist etwas schiefgelaufen. Lade die Seite neu, der Spielstand bleibt erhalten.'
  },
  global,
  setup,
  rules,
  game,
  turn,
  rounds,
  events,
  draw,
  lan,
  play
}

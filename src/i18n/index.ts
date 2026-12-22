import { createI18n } from 'vue-i18n'
import de from '@/i18n/locales/de'

// German only: the card terms are German, so another UI language would not make the game playable.
document.documentElement.lang = 'de'

export default createI18n({
  legacy: false,
  locale: 'de',
  fallbackLocale: 'de',
  messages: { de }
})

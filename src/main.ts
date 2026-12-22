import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp } from 'vue'
import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import 'vue-sonner/style.css'
import '@/styles/main.css'
import App from '@/App.vue'
import i18n from '@/i18n'
import { reportUnhandledError } from '@/lib/error'
import router from '@/router'

const app = createApp(App)
  .use(createPinia().use(piniaPluginPersistedstate))
  .use(router)
  .use(i18n)

app.config.errorHandler = (error, _instance, info) => reportUnhandledError(error, info)

app.mount('#app')

<script setup lang="ts">
import { BookOpen } from '@lucide/vue'
import { onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import LanJoinPanel from '@/components/lan/LanJoinPanel.vue'
import SetupRunningGame from '@/components/setup/SetupRunningGame.vue'
import SetupSettings from '@/components/setup/SetupSettings.vue'
import SetupStartPanel from '@/components/setup/SetupStartPanel.vue'
import SetupTeamsEditor from '@/components/setup/SetupTeamsEditor.vue'
import { Button } from '@/components/ui/button'
import { useSound } from '@/composables/useSound'
import { SOUNDS } from '@/data/sounds'
import { useGameStore } from '@/stores/game'

const store = useGameStore()
const { t } = useI18n()
const { play } = useSound()

// Phones joining show up here too, so every new name pops.
watch(
  () => store.players.length,
  (count, previous) => play(count > previous ? SOUNDS.pop : SOUNDS.bloop)
)

onMounted(() => store.ensureDefaultTeams())
</script>

<!-- Built for the TV first: teams side by side, settings and start in a column beside them. -->
<template>
  <div
    class="@container mx-auto flex w-full max-w-[110rem] flex-1 flex-col gap-8 px-4 py-6 sm:px-8 lg:py-10"
  >
    <header class="flex items-center justify-between gap-4">
      <h1 class="text-4xl font-bold tracking-tight text-primary">{{ t('app.name') }}</h1>
      <Button
        as-child
        variant="outline"
        class="motion-press h-12 touch-manipulation rounded-xl px-5 text-base"
      >
        <RouterLink :to="{ name: 'rules' }">
          <BookOpen class="size-5" aria-hidden="true" />
          {{ t('setup.rules_link') }}
        </RouterLink>
      </Button>
    </header>

    <SetupRunningGame v-if="store.status !== 'setup'" class="motion-stagger" />

    <!-- Phone order: teams, settings, start, phones. Wide: start and phones sit under the teams. -->
    <div class="grid items-start gap-8 @7xl:grid-cols-[minmax(0,1fr)_24rem]">
      <SetupTeamsEditor class="@7xl:col-start-1 @7xl:row-start-1" />
      <SetupSettings
        class="motion-stagger @7xl:col-start-2 @7xl:row-span-3 @7xl:row-start-1"
        :style="{ '--stagger-index': 2 }"
      />
      <SetupStartPanel
        v-if="store.status === 'setup'"
        class="motion-stagger @7xl:col-start-1 @7xl:row-start-2"
        :style="{ '--stagger-index': 3 }"
      />
      <LanJoinPanel class="motion-stagger @7xl:col-start-1" :style="{ '--stagger-index': 4 }" />
    </div>
  </div>
</template>

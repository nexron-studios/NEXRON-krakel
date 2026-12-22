<script setup lang="ts">
import { Flag, Handshake, Play, TriangleAlert } from '@lucide/vue'
import { computed, ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import SetupSegmented from '@/components/setup/SetupSegmented.vue'
import { Button } from '@/components/ui/button'
import { useSound } from '@/composables/useSound'
import { SOUNDS } from '@/data/sounds'
import { useGameStore } from '@/stores/game'

const RANDOM_START = 'random'

const startTeamId = ref<string>(RANDOM_START)

const store = useGameStore()
const router = useRouter()
const { t } = useI18n()
const { play } = useSound()
const titleId = useId()

const startOptions = computed(() => [
  { value: RANDOM_START, label: t('setup.random') },
  ...store.teams.map((team) => ({ value: team.id, label: team.name, color: team.color }))
])

const startGame = () => {
  store.startGame(store.teamById.has(startTeamId.value) ? startTeamId.value : undefined)
  if (store.status !== 'playing') return
  play(SOUNDS.start)
  void router.push({ name: 'game' })
}
</script>

<template>
  <section
    class="@container rounded-2xl border-2 border-transparent bg-card p-5 shadow-md"
    :aria-labelledby="titleId"
  >
    <div class="grid gap-x-8 gap-y-5 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div class="flex flex-col gap-4">
        <h2 :id="titleId" class="flex items-center gap-3 text-2xl font-semibold">
          <Flag class="size-6 text-primary" aria-hidden="true" />
          {{ t('setup.who_starts') }}
        </h2>
        <SetupSegmented
          v-model="startTeamId"
          :options="startOptions"
          :label="t('setup.who_starts')"
          :min-item-width="104"
        />
        <p class="flex gap-3 text-base text-pretty">
          <Handshake class="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          {{ t('setup.accuracy_hint') }}
        </p>
      </div>

      <div class="flex flex-col justify-end gap-4">
        <ul v-if="store.setupProblems.length" class="flex flex-col gap-2" aria-live="polite">
          <li
            v-for="problem in store.setupProblems"
            :key="problem.key + JSON.stringify(problem.params)"
            class="flex items-start gap-2 text-base font-semibold text-warning"
          >
            <TriangleAlert class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            {{ t(problem.key, problem.params ?? {}) }}
          </li>
        </ul>
        <Button
          size="lg"
          class="motion-press h-16 touch-manipulation rounded-2xl text-xl font-bold shadow-md"
          :disabled="!store.canStart"
          @click="startGame"
        >
          <Play class="size-6" aria-hidden="true" />
          {{ t('setup.start') }}
        </Button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { Plus, Shuffle, UserRound, Users } from '@lucide/vue'
import { computed, nextTick, ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'
import SetupTeamCard from '@/components/setup/SetupTeamCard.vue'
import { Button } from '@/components/ui/button'
import { useSound } from '@/composables/useSound'
import { SOUNDS } from '@/data/sounds'
import { MAX_TEAMS, SOLO_PLAYER_COUNT, useGameStore } from '@/stores/game'
import type { Team } from '@/types/game.type'

const movingPlayerId = ref<string | null>(null)

const store = useGameStore()
const { t } = useI18n()
const { play } = useSound()
const titleId = useId()

const isSetup = computed(() => store.status === 'setup')
const canOfferSolo = computed(
  // The rounds mode has no every-one-for-themselves variant: a team guesses for its presenter.
  () =>
    isSetup.value && !store.isRounds && store.players.length === SOLO_PLAYER_COUNT && !store.isSolo
)

// The player travels to the other team as a shared element (View Transitions). Meanwhile the
// TransitionGroups stand still, so the chip exists once and the browser can pair old and new.
const addTeam = () => {
  if (store.addTeam()) play(SOUNDS.pop)
}

const shuffle = () => {
  store.shuffleTeams()
  play(SOUNDS.shuffle)
}

const movePlayer = async (playerId: string, teamId: string) => {
  if (!document.startViewTransition) {
    store.movePlayer(playerId, teamId)
    return
  }
  movingPlayerId.value = playerId
  await nextTick()
  const transition = document.startViewTransition(async () => {
    store.movePlayer(playerId, teamId)
    await nextTick()
  })
  await transition.finished
  if (movingPlayerId.value === playerId) movingPlayerId.value = null
}

const removeTeam = (team: Team) => {
  const index = store.teams.indexOf(team)
  const snapshot = { ...team, playerIds: [...team.playerIds] }
  const members = store.players.filter((player) => team.playerIds.includes(player.id))
  store.removeTeam(team.id)
  if (members.length === 0) return
  toast(t('setup.team_removed', { team: team.name }), {
    action: { label: t('global.undo'), onClick: () => store.restoreTeam(snapshot, members, index) }
  })
}
</script>

<!-- Teams and players. Works in setup and mid-game; the store refuses what a running game forbids. -->
<template>
  <section class="flex flex-col gap-5" :aria-labelledby="titleId">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 :id="titleId" class="flex items-center gap-3 text-2xl font-semibold">
        <Users class="size-6 text-primary" aria-hidden="true" />
        {{ t('setup.teams_title') }}
      </h2>
      <div v-if="isSetup" class="flex flex-wrap gap-2">
        <Button
          variant="outline"
          class="motion-press h-11 touch-manipulation rounded-xl px-4 text-base"
          :disabled="store.players.length < 2"
          @click="shuffle"
        >
          <Shuffle class="size-5" aria-hidden="true" />
          {{ t('setup.shuffle') }}
        </Button>
        <Button
          variant="outline"
          class="motion-press h-11 touch-manipulation rounded-xl px-4 text-base"
          :disabled="store.teams.length >= MAX_TEAMS"
          @click="addTeam"
        >
          <Plus class="size-5" aria-hidden="true" />
          {{ t('setup.add_team') }}
        </Button>
      </div>
    </div>

    <div
      v-if="canOfferSolo || store.isSolo"
      class="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-accent px-4 py-3 text-accent-foreground"
    >
      <UserRound class="size-5 shrink-0" aria-hidden="true" />
      <p class="min-w-0 flex-1 basis-64 text-base">
        {{ store.isSolo ? t('setup.solo_active') : t('setup.solo_offer') }}
      </p>
      <Button
        v-if="canOfferSolo"
        class="motion-press h-11 touch-manipulation rounded-xl px-4 text-base"
        variant="outline"
        @click="store.arrangeSolo()"
      >
        {{ t('setup.solo_button') }}
      </Button>
    </div>

    <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,19rem),1fr))] items-stretch gap-4">
      <SetupTeamCard
        v-for="(team, index) in store.teams"
        :key="team.id"
        :team
        :moving-player-id="movingPlayerId"
        class="motion-stagger"
        :style="{ '--stagger-index': index }"
        @move="movePlayer"
        @remove="removeTeam(team)"
      />
    </div>
  </section>
</template>

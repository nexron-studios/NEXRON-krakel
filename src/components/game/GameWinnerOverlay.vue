<script setup lang="ts">
import { Play, Trophy, Undo2, Users } from '@lucide/vue'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import GameConfetti from '@/components/game/GameConfetti.vue'
import GameRanking from '@/components/game/GameRanking.vue'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useGameStore } from '@/stores/game'
import { TEAM_BG_CLASS } from '@/utils/game/colorClass'

const { isShown } = defineProps<{ isShown: boolean }>()

const { t } = useI18n()
const store = useGameStore()
const { winnerId, teamById, playerById, isSolo, isRounds, teams } = storeToRefs(store)

const listFormat = new Intl.ListFormat('de', { type: 'conjunction' })

const winner = computed(() => (winnerId.value ? teamById.value.get(winnerId.value) : undefined))
/** The rounds mode can end level at the top; then there is no winner, only the leaders. */
const isTie = computed(() => isRounds.value && winner.value === undefined)
const playerNames = computed(() =>
  listFormat.format(
    (winner.value?.playerIds ?? []).map((id) => playerById.value.get(id)?.name ?? '')
  )
)
const leaderNames = computed(() => {
  const best = Math.max(...teams.value.map((team) => team.score))
  return listFormat.format(
    teams.value.filter((team) => team.score === best).map((team) => team.name)
  )
})

const playAgain = () => store.startGame()
// GameView sends everyone back to setup as soon as the status says so.
const backToSetup = () => store.endGame()
const undo = () => store.undoLastTurn()
</script>

<!-- No close on Escape or outside click: the evening goes on only through one of the buttons. -->
<template>
  <AlertDialog :open="isShown && (winner !== undefined || isTie)">
    <AlertDialogContent
      class="max-w-[calc(100%-2rem)] gap-6 rounded-3xl p-8 text-center shadow-md data-[size=default]:max-w-xl data-[size=default]:sm:max-w-xl lg:p-10"
    >
      <template v-if="winner || isTie">
        <div
          :class="
            cn(
              'motion-pop mx-auto grid size-20 place-items-center rounded-3xl text-primary-foreground shadow-md lg:size-24',
              winner ? TEAM_BG_CLASS[winner.color] : 'bg-primary'
            )
          "
        >
          <Trophy class="size-10 lg:size-12" aria-hidden="true" />
        </div>
        <div class="flex flex-col gap-2">
          <AlertDialogTitle class="font-heading text-3xl font-bold text-balance lg:text-4xl">
            {{ winner ? t('game.winner_title', { team: winner.name }) : t('rounds.end.tie_title') }}
          </AlertDialogTitle>
          <AlertDialogDescription
            class="text-lg text-muted-foreground"
            :class="{ 'sr-only': winner && isSolo }"
          >
            {{ winner ? playerNames : t('rounds.end.tie_hint', { teams: leaderNames }) }}
          </AlertDialogDescription>
        </div>
        <div v-if="isRounds" class="grid gap-2 text-left">
          <h3 class="font-heading text-xl font-semibold">{{ t('rounds.end.ranking') }}</h3>
          <GameRanking :teams />
        </div>
        <div class="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            class="motion-press h-12 gap-2 rounded-xl px-6 text-lg shadow-md"
            @click="playAgain"
          >
            <Play class="size-5" aria-hidden="true" />
            {{ t('game.play_again') }}
          </Button>
          <Button
            variant="outline"
            class="motion-press h-12 gap-2 rounded-xl px-6 text-lg shadow-sm"
            @click="backToSetup"
          >
            <Users class="size-5" aria-hidden="true" />
            {{ t('game.back_to_setup') }}
          </Button>
        </div>
        <!-- A rounds game ends on "Nächstes Team", not on a judged turn, so there is nothing to undo. -->
        <div v-if="!isRounds" class="flex items-center justify-center gap-1 text-muted-foreground">
          <span>{{ t('game.undo_hint') }}</span>
          <Button variant="ghost" class="motion-press h-10 gap-1.5 px-3 text-base" @click="undo">
            <Undo2 class="size-4" aria-hidden="true" />
            {{ t('global.undo') }}
          </Button>
        </div>
      </template>
    </AlertDialogContent>
  </AlertDialog>
  <GameConfetti v-if="isShown && (winner || isTie)" />
</template>

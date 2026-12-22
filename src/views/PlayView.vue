<script setup lang="ts">
import { RefreshCw, Trophy, Tv, Users, WifiOff } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import KrkEmpty from '@/components/common/KrkEmpty.vue'
import PlayHeader from '@/components/play/PlayHeader.vue'
import PlayJoinForm from '@/components/play/PlayJoinForm.vue'
import PlayPresenter from '@/components/play/PlayPresenter.vue'
import PlayRoundPresenter from '@/components/play/PlayRoundPresenter.vue'
import PlayRoundStandings from '@/components/play/PlayRoundStandings.vue'
import PlayRoundWatch from '@/components/play/PlayRoundWatch.vue'
import PlayTeams from '@/components/play/PlayTeams.vue'
import PlayWatch from '@/components/play/PlayWatch.vue'
import { Button } from '@/components/ui/button'
import { useLanClient } from '@/composables/useLanClient'
import { usePlayAttention } from '@/composables/usePlayAttention'
import { usePlayIdentity } from '@/composables/usePlayIdentity'
import type { TurnPhase } from '@/types/game.type'
import type { PlayAction } from '@/types/play.type'
import { playTurnOf } from '@/utils/play/turn'

const PHASE_ORDER: TurnPhase['kind'][] = [
  'chooseStack',
  'memorize',
  'act',
  'result',
  'roundReady',
  'roundAct',
  'roundResult'
]

/** 1 = a step forward (enters from the right), -1 = back by undo. */
const direction = ref(1)

const { t } = useI18n()
const { identity, rememberName } = usePlayIdentity()
const { game, isConnected, clockOffsetMs, send, reconnect } = useLanClient(() => identity.value.id)

const me = computed(() => game.value?.players.find((p) => p.id === identity.value.id) ?? null)
const turn = computed(() => (game.value ? playTurnOf(game.value, identity.value.id) : null))
const isPresenter = computed(
  () => game.value?.status === 'playing' && turn.value?.role === 'presenter'
)
const winnerName = computed(
  () => game.value?.teams.find((team) => team.id === game.value?.winnerId)?.name ?? ''
)
const step = computed(() =>
  game.value
    ? game.value.turnCount * PHASE_ORDER.length + PHASE_ORDER.indexOf(game.value.turn.kind)
    : 0
)

const act = (action: PlayAction) => send({ ...action, playerId: identity.value.id })

const join = (name: string, teamId: string) => {
  rememberName(name)
  act({ kind: 'join', name, teamId })
}

const saveProfile = (name: string, teamId: string) => {
  rememberName(name)
  if (name !== me.value?.name) act({ kind: 'rename', name })
  if (teamId !== turn.value?.myTeam?.id) act({ kind: 'switchTeam', teamId })
}

// Each phase is a new screen; the old scroll position would hide its top.
watch(step, (current, previous) => {
  direction.value = current >= previous ? 1 : -1
  window.scrollTo({ top: 0 })
})

usePlayAttention(isPresenter)
</script>

<!-- Nothing here is worth copying, and a finger resting next to the pad would select it all. -->
<template>
  <div
    class="@container mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] select-none [-webkit-touch-callout:none] [&_input]:select-text"
  >
    <p
      v-if="game && !isConnected"
      role="status"
      class="sticky top-2 z-10 flex items-center gap-2.5 rounded-xl bg-foreground px-4 py-3 text-base font-semibold text-background shadow-md"
    >
      <WifiOff class="size-5 shrink-0" aria-hidden="true" />
      {{ t('play.offline') }}
    </p>

    <KrkEmpty
      v-if="!game"
      :icon="Tv"
      :title="t('play.connecting.title')"
      :hint="t('play.connecting.hint')"
    >
      <Button
        variant="outline"
        class="motion-press h-12 touch-manipulation gap-2 rounded-full px-5 text-base"
        @click="reconnect"
      >
        <RefreshCw class="size-5" aria-hidden="true" />
        {{ t('play.connecting.retry') }}
      </Button>
    </KrkEmpty>

    <section v-else-if="!me" class="mx-auto grid w-full max-w-lg gap-6">
      <header class="grid gap-1">
        <h1 class="font-heading text-3xl font-bold">{{ t('play.join.heading') }}</h1>
        <p class="text-base text-muted-foreground">{{ t('play.join.hint') }}</p>
      </header>
      <PlayJoinForm
        :teams="game.teams"
        :players="game.players"
        :name="identity.name"
        :submit-label="t('play.join.submit')"
        @submit="join"
      />
    </section>

    <template v-else-if="turn">
      <PlayHeader
        :me
        :my-team="turn.myTeam"
        :teams="game.teams"
        :players="game.players"
        @save="saveProfile"
      />

      <div
        v-if="game.status === 'setup'"
        class="grid flex-1 gap-8 @3xl:grid-cols-[minmax(0,1fr)_22rem] @3xl:items-start"
      >
        <KrkEmpty :icon="Users" :title="t('play.lobby.title')" :hint="t('play.lobby.hint')" />
        <PlayTeams :teams="game.teams" :players="game.players" :player-id="identity.id" />
      </div>

      <PlayRoundStandings
        v-else-if="game.status === 'won' && turn.isRounds"
        :teams="game.teams"
        :winner-id="game.winnerId"
      />

      <KrkEmpty
        v-else-if="game.status === 'won'"
        :icon="Trophy"
        :title="t('play.won.title', { team: winnerName })"
        :hint="t('play.won.hint')"
      />

      <div
        v-else
        class="-mx-4 grid flex-1 grid-rows-[1fr_auto] gap-10 overflow-x-clip px-4 @3xl:grid-cols-[minmax(0,1fr)_22rem] @3xl:grid-rows-none @3xl:items-start"
        :class="{ 'opacity-60': !isConnected }"
        :inert="!isConnected"
        :style="{ '--tab-direction': direction }"
      >
        <!-- Only the watching screens fill the height to centre. A stretched presenter screen gives the
             term card all of it and squeezes the drawing sheet onto the buttons below. -->
        <Transition name="tab-slide" mode="out-in">
          <PlayRoundPresenter
            v-if="turn.isRounds && turn.role === 'presenter'"
            :key="step"
            class="self-start"
            :game
            :turn
            :clock-offset-ms="clockOffsetMs"
            @act="act"
          />
          <PlayRoundWatch
            v-else-if="turn.isRounds"
            :key="-step - 1"
            :game
            :turn
            :clock-offset-ms="clockOffsetMs"
            @act="act"
          />
          <PlayPresenter
            v-else-if="turn.role === 'presenter'"
            :key="step"
            class="self-start"
            :game
            :turn
            :clock-offset-ms="clockOffsetMs"
            @act="act"
          />
          <PlayWatch
            v-else
            :key="-step - 1"
            :game
            :turn
            :clock-offset-ms="clockOffsetMs"
            @act="act"
          />
        </Transition>
        <PlayTeams
          :teams="game.teams"
          :players="game.players"
          :player-id="identity.id"
          :active-team-id="turn.activeTeam?.id ?? null"
          is-playing
          :is-result="game.turn.kind === 'result'"
          :is-rounds="turn.isRounds"
        />
      </div>
    </template>
  </div>
</template>

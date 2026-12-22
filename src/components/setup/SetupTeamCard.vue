<script setup lang="ts">
import { ArrowRightLeft, Minus, Plus, Trash2, UserMinus, UserPlus } from '@lucide/vue'
import { computed, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'
import KrkEmpty from '@/components/common/KrkEmpty.vue'
import LanPhoneMark from '@/components/lan/LanPhoneMark.vue'
import SetupIconButton from '@/components/setup/SetupIconButton.vue'
import SetupNameInput from '@/components/setup/SetupNameInput.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useLanHost } from '@/composables/useLanHost'
import { MIN_TEAMS, useGameStore } from '@/stores/game'
import type { Player, Team } from '@/types/game.type'
import { GOAL_POSITION, START_POSITION } from '@/utils/game/board'

const { team, movingPlayerId } = defineProps<{ team: Team; movingPlayerId: string | null }>()

const emit = defineEmits<{
  move: [playerId: string, teamId: string]
  remove: []
}>()

const newName = ref('')
const form = useTemplateRef<HTMLFormElement>('form')

const store = useGameStore()
const { t } = useI18n()
const { connectedPlayerIds } = useLanHost()

const players = computed(() => team.playerIds.flatMap((id) => store.playerById.get(id) ?? []))
const otherTeams = computed(() => store.teams.filter((other) => other.id !== team.id))
const canRemoveTeam = computed(() => store.status === 'setup' && store.teams.length > MIN_TEAMS)
const standing = computed(() =>
  store.isRounds
    ? {
        text: t('global.points', team.score),
        takeKey: 'setup.take_point',
        giveKey: 'setup.give_point',
        canTake: true,
        canGive: true
      }
    : {
        text: t('global.fields', team.position),
        takeKey: 'setup.take_field',
        giveKey: 'setup.give_field',
        canTake: team.position > START_POSITION,
        canGive: team.position < GOAL_POSITION - 1
      }
)

const addPlayer = () => {
  if (!store.addPlayer(team.id, newName.value)) return
  newName.value = ''
  form.value?.querySelector('input')?.focus()
}

const removePlayer = (player: Player) => {
  const index = team.playerIds.indexOf(player.id)
  const teamId = team.id
  if (!store.removePlayer(player.id)) return
  toast(t('setup.player_removed', { player: player.name }), {
    action: { label: t('global.undo'), onClick: () => store.restorePlayer(player, teamId, index) }
  })
}
</script>

<template>
  <section
    class="@container flex flex-col gap-4 rounded-2xl border-2 border-(--team)/35 bg-card p-4 shadow-md"
    :style="{ '--team': `var(--team-${team.color})` }"
  >
    <header class="flex items-center gap-3">
      <span
        aria-hidden="true"
        class="size-11 shrink-0 rounded-full bg-(--team) shadow-sm ring-4 ring-(--team)/25"
      />
      <div class="min-w-0 flex-1">
        <SetupNameInput
          :value="team.name"
          :label="t('setup.team_name_label')"
          class="font-heading text-2xl"
          @rename="store.renameTeam(team.id, $event)"
        />
        <p class="px-2 text-sm text-muted-foreground tabular-nums">
          {{ t('setup.player_count', players.length) }}
        </p>
      </div>
      <SetupIconButton
        v-if="canRemoveTeam"
        :icon="Trash2"
        :label="t('setup.remove_team', { team: team.name })"
        class="text-muted-foreground hover:text-destructive"
        @click="emit('remove')"
      />
    </header>

    <div
      v-if="store.status === 'playing'"
      class="flex items-center justify-between gap-2 rounded-xl border-2 p-1"
    >
      <SetupIconButton
        :icon="Minus"
        :label="t(standing.takeKey, { team: team.name })"
        :disabled="!standing.canTake"
        @click="store.adjustTeam(team.id, -1)"
      />
      <p class="font-heading text-xl font-semibold tabular-nums" aria-live="polite">
        {{ standing.text }}
      </p>
      <SetupIconButton
        :icon="Plus"
        :label="t(standing.giveKey, { team: team.name })"
        :disabled="!standing.canGive"
        @click="store.adjustTeam(team.id, 1)"
      />
    </div>

    <TransitionGroup
      tag="ul"
      :css="movingPlayerId === null"
      class="relative flex flex-col gap-2"
      move-class="transition-transform duration-(--duration-spring-snappy) ease-(--ease-spring-snappy)"
      enter-active-class="transition-[opacity,translate] duration-200 ease-out-quart"
      enter-from-class="opacity-0 translate-y-2"
      leave-active-class="absolute inset-x-0 transition-opacity duration-100 ease-out-quart"
      leave-to-class="opacity-0"
    >
      <li
        v-for="player in players"
        :key="player.id"
        class="flex items-center gap-1 rounded-xl bg-muted py-1 pr-1 pl-1"
        :style="{ viewTransitionName: player.id === movingPlayerId ? 'moving-player' : undefined }"
      >
        <SetupNameInput
          :value="player.name"
          :label="t('setup.player_name_label', { player: player.name })"
          class="flex-1 text-lg md:text-xl"
          @rename="store.renamePlayer(player.id, $event)"
        />
        <LanPhoneMark
          v-if="connectedPlayerIds.includes(player.id)"
          class="px-1 text-muted-foreground"
        />
        <SetupIconButton
          v-for="other in otherTeams"
          :key="other.id"
          :icon="ArrowRightLeft"
          :label="t('setup.move_player', { player: player.name, team: other.name })"
          :disabled="!store.canLeaveTeam(player.id)"
          @click="emit('move', player.id, other.id)"
        >
          <span
            aria-hidden="true"
            class="absolute top-1 right-1 size-3 rounded-full ring-2 ring-muted"
            :style="{ backgroundColor: `var(--team-${other.color})` }"
          />
        </SetupIconButton>
        <SetupIconButton
          :icon="UserMinus"
          :label="t('setup.remove_player', { player: player.name })"
          :disabled="!store.canLeaveTeam(player.id)"
          class="text-muted-foreground hover:text-destructive"
          @click="removePlayer(player)"
        />
      </li>
    </TransitionGroup>

    <KrkEmpty
      v-if="players.length === 0"
      size="sm"
      :icon="UserPlus"
      :title="t('setup.team_empty_title')"
      :hint="t('setup.team_empty_hint')"
    />

    <form ref="form" class="mt-auto flex gap-2" @submit.prevent="addPlayer">
      <Input
        v-model="newName"
        name="player-name"
        autocomplete="off"
        maxlength="40"
        :aria-label="t('setup.add_player_label', { team: team.name })"
        :placeholder="t('setup.add_player_placeholder')"
        class="h-12 rounded-xl bg-background px-3 text-lg md:text-lg"
      />
      <Button
        type="submit"
        variant="secondary"
        class="motion-press h-12 touch-manipulation rounded-xl px-4 text-base"
      >
        <Plus class="size-5" aria-hidden="true" />
        <span class="sr-only @xs:not-sr-only">{{ t('setup.add_player') }}</span>
      </Button>
    </form>
  </section>
</template>

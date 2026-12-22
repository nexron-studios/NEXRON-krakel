<script setup lang="ts">
import { Users } from '@lucide/vue'
import { computed, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import KrkEmpty from '@/components/common/KrkEmpty.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Player, Team } from '@/types/game.type'
import { TEAM_BG_CLASS } from '@/utils/game/colorClass'

const NAME_MAX_LENGTH = 40

const {
  teams,
  players,
  name: initialName,
  teamId: initialTeamId = null,
  submitLabel
} = defineProps<{
  teams: Team[]
  players: Player[]
  name: string
  /** Preselected team; without one the team with the fewest players. */
  teamId?: string | null
  submitLabel: string
}>()

const emit = defineEmits<{
  submit: [name: string, teamId: string]
}>()

const fewestFirst = [...teams].sort((a, b) => a.playerIds.length - b.playerIds.length)

const name = ref(initialName)
const teamId = ref(initialTeamId ?? fewestFirst[0]?.id ?? null)
const isNameMissing = ref(false)
const isTeamMissing = ref(false)
const isShaking = ref(false)

const nameInput = useTemplateRef<InstanceType<typeof Input>>('nameInput')
const { t } = useI18n()

const nameOf = computed(() => new Map(players.map((player) => [player.id, player.name])))

const membersOf = (team: Team): string =>
  team.playerIds.map((id) => nameOf.value.get(id) ?? '').join(', ') || t('play.join.nobody_yet')

const submit = () => {
  const trimmed = name.value.trim()
  isNameMissing.value = !trimmed
  isTeamMissing.value = !teams.some((team) => team.id === teamId.value)
  if (isNameMissing.value || isTeamMissing.value) {
    isShaking.value = true
    if (isNameMissing.value) (nameInput.value?.$el as HTMLInputElement | undefined)?.focus()
    return
  }
  emit('submit', trimmed, teamId.value!)
}
</script>

<template>
  <form class="flex flex-col gap-8" novalidate @submit.prevent="submit">
    <div class="grid gap-2">
      <Label for="play-name" class="text-base font-bold">{{ t('play.join.name_label') }}</Label>
      <Input
        id="play-name"
        ref="nameInput"
        v-model="name"
        name="nickname"
        autocomplete="nickname"
        enterkeyhint="done"
        :maxlength="NAME_MAX_LENGTH"
        :aria-invalid="isNameMissing || undefined"
        aria-describedby="play-name-error"
        class="h-12 rounded-xl px-3 text-base md:text-base"
        @input="isNameMissing = false"
      />
      <p
        v-if="isNameMissing"
        id="play-name-error"
        class="text-sm font-semibold text-destructive"
        :class="{ 'motion-shake': isShaking }"
        @animationend="isShaking = false"
      >
        {{ t('play.join.name_missing') }}
      </p>
    </div>

    <KrkEmpty
      v-if="teams.length === 0"
      :icon="Users"
      :title="t('play.join.no_teams_title')"
      :hint="t('play.join.no_teams_hint')"
      size="sm"
    />
    <fieldset v-else class="grid gap-2">
      <legend class="mb-2 text-base font-bold">{{ t('play.join.team_label') }}</legend>
      <label
        v-for="(team, index) in teams"
        :key="team.id"
        class="motion-press motion-stagger flex min-h-14 cursor-pointer touch-manipulation items-center gap-3 rounded-2xl border-2 border-border bg-card px-4 py-3 has-checked:border-primary has-checked:bg-accent has-focus-visible:ring-4 has-focus-visible:ring-ring/50"
        :style="{ '--stagger-index': index }"
      >
        <input v-model="teamId" type="radio" name="team" :value="team.id" class="sr-only" />
        <span
          class="size-6 shrink-0 rounded-full shadow-sm ring-2 ring-card"
          :class="TEAM_BG_CLASS[team.color]"
          aria-hidden="true"
        />
        <span class="grid min-w-0">
          <span class="truncate font-heading text-lg font-semibold">{{ team.name }}</span>
          <span class="truncate text-sm text-muted-foreground">{{ membersOf(team) }}</span>
        </span>
      </label>
      <p v-if="isTeamMissing" class="text-sm font-semibold text-destructive">
        {{ t('play.join.team_missing') }}
      </p>
    </fieldset>

    <Button
      type="submit"
      class="motion-press h-14 w-full touch-manipulation rounded-2xl font-heading text-xl shadow-md"
      :disabled="teams.length === 0"
    >
      {{ submitLabel }}
    </Button>
  </form>
</template>

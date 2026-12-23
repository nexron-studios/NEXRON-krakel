<script setup lang="ts">
import { Flag, Trophy } from '@lucide/vue'
import { useMediaQuery } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import GamePawn from '@/components/game/GamePawn.vue'
import { cn } from '@/lib/utils'
import { useGameStore } from '@/stores/game'
import type { Slot } from '@/types/game.type'
import { fieldPresentations, GOAL_POSITION, slotAt } from '@/utils/game/board'
import { CELL_COUNT, cellOf, rowCount } from '@/utils/game/boardGrid'
import { eventIcon } from '@/utils/game/eventIcon'
import { EVENT_TONE, eventAt } from '@/utils/game/events'
import { EVENT_TONE_CLASS, SLOT_CLASS, TEAM_RING_CLASS } from '@/utils/game/colorClass'
import { presentationIcon } from '@/utils/game/presentationIcon'

const { positions, knockedTeamIds } = defineProps<{
  /** Where each pawn stands right now, by team id; walks while a result plays. */
  positions: Record<string, number>
  knockedTeamIds: string[]
}>()

const isWide = useMediaQuery('(min-width: 1024px)')
const { t } = useI18n()
const store = useGameStore()
const { teams, activeTeam } = storeToRefs(store)

const columns = computed(() => (isWide.value ? 8 : 6))
const rows = computed(() => rowCount(columns.value))

const cells = computed(() =>
  Array.from({ length: CELL_COUNT }, (_, position) => {
    const slot = slotAt(position)
    const isGoal = position === GOAL_POSITION
    const event = eventAt(position)
    return {
      position,
      slot,
      icons:
        slot !== null
          ? fieldPresentations(slot).map((each) => presentationIcon[each])
          : [isGoal ? Trophy : Flag],
      labelKey: slot !== null ? null : isGoal ? 'game.goal' : 'game.start',
      event,
      ...cellOf(position, columns.value)
    }
  })
)

/** The track line through the cell centres, in cell units; it shows in the gaps between fields. */
const trackPoints = computed(() =>
  cells.value.map((cell) => `${cell.column + 0.5},${cell.row + 0.5}`).join(' ')
)

const pawns = computed(() =>
  teams.value.map((team) => {
    const position = positions[team.id] ?? team.position
    const sharing = teams.value.filter(
      (other) => (positions[other.id] ?? other.position) === position
    )
    return {
      team,
      cell: cellOf(position, columns.value),
      stackIndex: sharing.indexOf(team),
      stackCount: sharing.length
    }
  })
)

const occupied = computed(
  () => new Set(teams.value.map((team) => positions[team.id] ?? team.position))
)

const activePosition = computed(() =>
  activeTeam.value ? (positions[activeTeam.value.id] ?? activeTeam.value.position) : null
)

/** The symbols sit in the middle of a field; a pawn or an event there sends them to the corners. */
const isCornered = (position: number): boolean =>
  occupied.value.has(position) || eventAt(position) !== null

const iconsClass = (position: number, hasLabel: boolean): string => {
  if (isCornered(position)) return 'top-[7%] justify-between px-[9%]'
  return cn('justify-center gap-[10%] -translate-y-1/2', hasLabel ? 'top-[42%]' : 'top-1/2')
}

const cellClass = (slot: Slot | null, position: number): string => {
  if (position === GOAL_POSITION) return 'bg-primary text-primary-foreground'
  if (slot === null) return 'bg-card text-foreground'
  return SLOT_CLASS[slot]
}
</script>

<!-- Pawns sit over the grid and move by transform, so a step is one spring, not a re-layout. -->
<template>
  <div
    class="grid min-h-0 place-items-center lg:[container-type:size]"
    role="img"
    :aria-label="t('game.board')"
  >
    <div
      class="relative grid aspect-(--board-ratio) w-full lg:w-[min(100cqw,calc(100cqh*var(--board-ratio)))]"
      :style="{
        '--board-ratio': `${columns}/${rows}`,
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`
      }"
    >
      <svg
        class="pointer-events-none absolute inset-0 size-full text-border"
        :viewBox="`0 0 ${columns} ${rows}`"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polyline
          :points="trackPoints"
          fill="none"
          stroke="currentColor"
          stroke-width="0.22"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <div
        v-for="cell in cells"
        :key="cell.position"
        class="p-1 lg:p-1.5"
        :style="{ gridRow: cell.row + 1, gridColumn: cell.column + 1 }"
        aria-hidden="true"
      >
        <div
          :class="
            cn(
              'relative grid size-full place-items-center overflow-hidden rounded-[24%] shadow-sm ring-offset-2 ring-offset-background transition-shadow duration-(--duration-ui)',
              cellClass(cell.slot, cell.position),
              cell.position === activePosition && activeTeam
                ? ['ring-4', TEAM_RING_CLASS[activeTeam.color]]
                : ''
            )
          "
        >
          <!-- Start and goal have one symbol and a name, which a pawn would half cover. -->
          <template v-if="!(cell.labelKey && occupied.has(cell.position))">
            <span
              class="absolute inset-x-0 flex"
              :class="iconsClass(cell.position, cell.labelKey !== null)"
            >
              <component
                :is="icon"
                v-for="(icon, index) in cell.icons"
                :key="index"
                class="aspect-square h-auto"
                :class="isCornered(cell.position) ? 'w-[24%]' : 'w-[32%]'"
                :stroke-width="2.5"
              />
            </span>
            <span
              v-if="cell.event && !occupied.has(cell.position)"
              class="absolute bottom-[8%] left-1/2 grid size-[54%] -translate-x-1/2 place-items-center"
            >
              <!-- Round is good, a diamond is bad: the shape tells them apart without the colour. -->
              <span
                class="absolute border-2 border-card shadow-sm lg:border-3"
                :class="[
                  EVENT_TONE_CLASS[EVENT_TONE[cell.event]],
                  EVENT_TONE[cell.event] === 'good'
                    ? 'inset-0 rounded-full'
                    : 'inset-[9%] rotate-45 rounded-[18%]'
                ]"
              />
              <component
                :is="eventIcon[cell.event]"
                class="relative size-[56%] text-event-good-ink"
                :stroke-width="2.5"
              />
            </span>
            <span
              v-if="cell.labelKey"
              class="absolute inset-x-0 bottom-[6%] text-center font-heading text-xs font-bold lg:text-base"
            >
              {{ t(cell.labelKey) }}
            </span>
          </template>
        </div>
      </div>

      <GamePawn
        v-for="pawn in pawns"
        :key="pawn.team.id"
        :color="pawn.team.color"
        :cell="pawn.cell"
        :columns
        :rows
        :stack-index="pawn.stackIndex"
        :stack-count="pawn.stackCount"
        :is-active="pawn.team.id === activeTeam?.id"
        :is-knocked="knockedTeamIds.includes(pawn.team.id)"
      />
    </div>
  </div>
</template>

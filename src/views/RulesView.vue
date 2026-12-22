<script setup lang="ts">
import { ArrowLeft, Ban, Check, Shapes } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import {
  GOAL_SECTION,
  MORE_SECTIONS,
  PRESENTATION_INTRO,
  PRESENTATION_RULES,
  RULES_INTRO,
  SETUP_SECTION,
  TURN_SECTION,
  VALUES_SECTION
} from '@/data/rules'
import { useGameStore } from '@/stores/game'
import { presentationList, type Presentation } from '@/types/game.type'
import { presentationIcon } from '@/utils/game/presentationIcon'

const MODE_TILE: Record<Presentation, string> = {
  draw: 'bg-mode-draw text-mode-draw-ink',
  explain: 'bg-mode-explain text-mode-explain-ink',
  mime: 'bg-mode-mime text-mode-mime-ink'
}
const LEADING_SECTIONS = [GOAL_SECTION, SETUP_SECTION, VALUES_SECTION, TURN_SECTION]

const store = useGameStore()
const { t } = useI18n()

const isGameRunning = computed(() => store.status !== 'setup')
</script>

<template>
  <div class="mx-auto flex w-full max-w-[110rem] flex-1 flex-col gap-8 px-4 py-6 sm:px-8 lg:py-10">
    <header class="flex flex-col items-start gap-4">
      <Button
        as-child
        variant="ghost"
        class="motion-press -ml-2 h-11 touch-manipulation rounded-xl px-3 text-base"
      >
        <RouterLink :to="{ name: isGameRunning ? 'game' : 'setup' }">
          <ArrowLeft class="size-5" aria-hidden="true" />
          {{ isGameRunning ? t('rules.back_to_game') : t('rules.back_to_setup') }}
        </RouterLink>
      </Button>
      <h1 class="text-4xl font-bold tracking-tight">{{ t('rules.title') }}</h1>
      <p class="max-w-prose text-lg text-pretty text-muted-foreground">{{ RULES_INTRO }}</p>
    </header>

    <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,26rem),1fr))] gap-5">
      <template v-for="(group, groupIndex) in [LEADING_SECTIONS, MORE_SECTIONS]" :key="groupIndex">
        <section
          v-for="(section, index) in group"
          :key="section.id"
          class="motion-stagger flex flex-col gap-4 rounded-2xl border-2 border-transparent bg-card p-5 shadow-md"
          :class="{ 'col-span-full': section.isWide }"
          :style="{ '--stagger-index': groupIndex * 4 + index }"
        >
          <h2 class="flex items-center gap-3 text-2xl font-semibold">
            <span
              class="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground"
            >
              <component :is="section.icon" class="size-6" aria-hidden="true" />
            </span>
            {{ section.title }}
          </h2>
          <p v-if="section.intro" class="text-lg text-pretty">{{ section.intro }}</p>
          <ol v-if="section.steps" class="gap-x-10 lg:columns-2">
            <li
              v-for="(step, stepIndex) in section.steps"
              :key="step"
              class="mb-3 flex break-inside-avoid gap-3 text-lg"
            >
              <span
                aria-hidden="true"
                class="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-base font-bold text-primary-foreground tabular-nums"
              >
                {{ stepIndex + 1 }}
              </span>
              <span class="pt-0.5 text-pretty">{{ step }}</span>
            </li>
          </ol>
          <ul
            v-if="section.points"
            class="flex list-disc flex-col gap-2 pl-6 text-lg marker:text-primary"
          >
            <li v-for="point in section.points" :key="point" class="text-pretty">{{ point }}</li>
          </ul>
        </section>

        <section
          v-if="groupIndex === 0"
          class="motion-stagger col-span-full flex flex-col gap-5 rounded-2xl border-2 border-transparent bg-card p-5 shadow-md"
          :style="{ '--stagger-index': 4 }"
        >
          <h2 class="flex items-center gap-3 text-2xl font-semibold">
            <span
              class="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground"
            >
              <Shapes class="size-6" aria-hidden="true" />
            </span>
            {{ t('rules.presentation_title') }}
          </h2>
          <p class="max-w-prose text-lg text-pretty">{{ PRESENTATION_INTRO }}</p>
          <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-4">
            <article
              v-for="presentation in presentationList"
              :key="presentation"
              class="flex flex-col gap-4 rounded-xl bg-muted p-4"
            >
              <h3 class="flex items-center gap-3 text-xl font-semibold">
                <span
                  class="grid size-10 shrink-0 place-items-center rounded-lg"
                  :class="MODE_TILE[presentation]"
                >
                  <component
                    :is="presentationIcon[presentation]"
                    class="size-5"
                    aria-hidden="true"
                  />
                </span>
                {{ t(`global.presentation.${presentation}`) }}
              </h3>
              <div class="flex flex-col gap-2">
                <p class="font-semibold">{{ t('rules.forbidden') }}</p>
                <ul class="flex flex-col gap-1.5 text-lg">
                  <li
                    v-for="rule in PRESENTATION_RULES[presentation].forbidden"
                    :key="rule"
                    class="flex gap-2"
                  >
                    <Ban class="mt-1 size-5 shrink-0 text-destructive" aria-hidden="true" />
                    {{ rule }}
                  </li>
                </ul>
              </div>
              <div class="flex flex-col gap-2">
                <p class="font-semibold">{{ t('rules.allowed') }}</p>
                <ul class="flex flex-col gap-1.5 text-lg">
                  <li
                    v-for="rule in PRESENTATION_RULES[presentation].allowed"
                    :key="rule"
                    class="flex gap-2"
                  >
                    <Check class="mt-1 size-5 shrink-0 text-success" aria-hidden="true" />
                    {{ rule }}
                  </li>
                </ul>
              </div>
            </article>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

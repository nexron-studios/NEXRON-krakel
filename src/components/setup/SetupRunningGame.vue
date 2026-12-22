<script setup lang="ts">
import { CircleStop, Play, Trophy } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { useGameStore } from '@/stores/game'

const store = useGameStore()
const { t } = useI18n()

const isWon = computed(() => store.status === 'won')
</script>

<!-- Shown when the setup screen opens while a game runs or has just been won. -->
<template>
  <section
    class="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-2xl bg-accent px-5 py-4 text-accent-foreground shadow-sm"
  >
    <component :is="isWon ? Trophy : Play" class="size-7 shrink-0" aria-hidden="true" />
    <div class="min-w-0 flex-1 basis-72">
      <h2 class="text-xl font-semibold">
        {{ isWon ? t('setup.won_title') : t('setup.running_title') }}
      </h2>
      <p class="text-base">{{ isWon ? t('setup.won_hint') : t('setup.running_hint') }}</p>
    </div>
    <div class="flex flex-wrap gap-3">
      <Button
        v-if="isWon"
        variant="outline"
        class="motion-press h-12 touch-manipulation rounded-xl px-5 text-base"
        @click="store.endGame()"
      >
        <CircleStop class="size-5" aria-hidden="true" />
        {{ t('setup.new_game') }}
      </Button>
      <AlertDialog v-else>
        <AlertDialogTrigger as-child>
          <Button
            variant="outline"
            class="motion-press h-12 touch-manipulation rounded-xl px-5 text-base"
          >
            <CircleStop class="size-5" aria-hidden="true" />
            {{ t('setup.end_game') }}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{{ t('setup.end_confirm_title') }}</AlertDialogTitle>
            <AlertDialogDescription>{{ t('setup.end_confirm_text') }}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel class="motion-press">{{ t('global.cancel') }}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" class="motion-press" @click="store.endGame()">
              {{ t('setup.end_game') }}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Button
        as-child
        class="motion-press h-12 touch-manipulation rounded-xl px-5 text-base shadow-sm"
      >
        <RouterLink :to="{ name: 'game' }">
          <component :is="isWon ? Trophy : Play" class="size-5" aria-hidden="true" />
          {{ isWon ? t('setup.show_result') : t('setup.continue') }}
        </RouterLink>
      </Button>
    </div>
  </section>
</template>

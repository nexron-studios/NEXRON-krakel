<script setup lang="ts">
import {
  BookOpen,
  Flag,
  Menu,
  Moon,
  Music,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Timer,
  Undo2,
  Volume2,
  VolumeX
} from '@lucide/vue'
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import LanJoinCode from '@/components/lan/LanJoinCode.vue'
import SetupTeamsEditor from '@/components/setup/SetupTeamsEditor.vue'
import SetupTurnTimes from '@/components/setup/SetupTurnTimes.vue'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { useDarkMode } from '@/composables/useDarkMode'
import { useGameStore } from '@/stores/game'

const isAdminOpen = ref(false)
const isTimesOpen = ref(false)
const isJoinOpen = ref(false)
const isEndOpen = ref(false)

const { t } = useI18n()
const store = useGameStore()
const { settings } = storeToRefs(store)
const isDark = useDarkMode()

const repeatTurn = () => {
  store.repeatTurn()
  toast(t('game.turn_repeated'), {
    action: { label: t('global.undo'), onClick: store.undoRepeatTurn }
  })
}
const takeBack = () => {
  store.takeBackResult()
  toast(t('game.taken_back'))
}
const setSound = (isSoundOn: boolean) => store.updateSettings({ isSoundOn })
const setMusic = (isMusicOn: boolean) => store.updateSettings({ isMusicOn })
// GameView sends everyone back to setup as soon as the status says so.
const endGame = () => store.endGame()
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="outline" class="motion-press h-11 gap-2 rounded-xl px-4 text-base shadow-sm">
        <Menu class="size-5" aria-hidden="true" />
        {{ t('game.menu') }}
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-64 p-1.5">
      <!-- In the rounds mode a tally is corrected in the admin dialog instead. -->
      <DropdownMenuItem
        v-if="!store.isRounds"
        class="gap-2.5 px-2.5 py-2 text-base"
        :disabled="!store.canTakeBackResult"
        @select="takeBack"
      >
        <Undo2 class="size-5" aria-hidden="true" />
        {{ t('game.take_back') }}
      </DropdownMenuItem>
      <DropdownMenuItem
        class="gap-2.5 px-2.5 py-2 text-base"
        :disabled="!store.canRepeatTurn"
        @select="repeatTurn"
      >
        <RotateCcw class="size-5" aria-hidden="true" />
        {{ t('game.repeat_turn') }}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem class="gap-2.5 px-2.5 py-2 text-base" @select="isAdminOpen = true">
        <ShieldCheck class="size-5" aria-hidden="true" />
        {{ t('game.admin') }}
      </DropdownMenuItem>
      <DropdownMenuItem class="gap-2.5 px-2.5 py-2 text-base" @select="isTimesOpen = true">
        <Timer class="size-5" aria-hidden="true" />
        {{ t('setup.turn_seconds') }}
      </DropdownMenuItem>
      <DropdownMenuItem class="gap-2.5 px-2.5 py-2 text-base" @select="isJoinOpen = true">
        <Smartphone class="size-5" aria-hidden="true" />
        {{ t('lan.join_title') }}
      </DropdownMenuItem>
      <DropdownMenuItem as-child class="gap-2.5 px-2.5 py-2 text-base">
        <RouterLink :to="{ name: 'rules' }">
          <BookOpen class="size-5" aria-hidden="true" />
          {{ t('game.rules') }}
        </RouterLink>
      </DropdownMenuItem>
      <DropdownMenuCheckboxItem
        class="gap-2.5 py-2 pl-2.5 text-base"
        :model-value="settings.isSoundOn"
        @update:model-value="setSound"
        @select.prevent
      >
        <Volume2 v-if="settings.isSoundOn" class="size-5" aria-hidden="true" />
        <VolumeX v-else class="size-5" aria-hidden="true" />
        {{ t('game.sound') }}
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem
        class="gap-2.5 py-2 pl-2.5 text-base"
        :model-value="settings.isMusicOn"
        @update:model-value="setMusic"
        @select.prevent
      >
        <Music class="size-5" aria-hidden="true" />
        {{ t('game.music') }}
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem
        v-model="isDark"
        class="gap-2.5 py-2 pl-2.5 text-base"
        @select.prevent
      >
        <Moon class="size-5" aria-hidden="true" />
        {{ t('global.dark_mode') }}
      </DropdownMenuCheckboxItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        variant="destructive"
        class="gap-2.5 px-2.5 py-2 text-base"
        @select="isEndOpen = true"
      >
        <Flag class="size-5" aria-hidden="true" />
        {{ t('game.end_game') }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>

  <Dialog v-model:open="isAdminOpen">
    <DialogContent class="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
      <DialogHeader>
        <DialogTitle class="font-heading text-xl">{{ t('game.admin') }}</DialogTitle>
        <DialogDescription>{{ t('game.admin_hint') }}</DialogDescription>
      </DialogHeader>
      <SetupTeamsEditor />
    </DialogContent>
  </Dialog>

  <Dialog v-model:open="isTimesOpen">
    <DialogContent class="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle class="font-heading text-xl">{{ t('setup.turn_seconds') }}</DialogTitle>
        <DialogDescription>{{ t('game.times_hint') }}</DialogDescription>
      </DialogHeader>
      <SetupTurnTimes />
    </DialogContent>
  </Dialog>

  <Dialog v-model:open="isJoinOpen">
    <DialogContent class="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle class="font-heading text-xl">{{ t('lan.join_title') }}</DialogTitle>
        <DialogDescription class="sr-only">{{ t('lan.join_hint') }}</DialogDescription>
      </DialogHeader>
      <LanJoinCode />
    </DialogContent>
  </Dialog>

  <AlertDialog v-model:open="isEndOpen">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle class="font-heading text-xl">{{
          t('game.end_game_title')
        }}</AlertDialogTitle>
        <AlertDialogDescription>{{ t('game.end_game_hint') }}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel class="motion-press h-10 px-4 text-base">{{
          t('global.cancel')
        }}</AlertDialogCancel>
        <AlertDialogAction
          class="motion-press h-10 bg-destructive px-4 text-base text-primary-foreground hover:bg-destructive/90"
          @click="endGame"
        >
          {{ t('game.end_game') }}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script setup lang="ts">
import { UserPen } from '@lucide/vue'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PlayJoinForm from '@/components/play/PlayJoinForm.vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import type { Player, Team } from '@/types/game.type'

defineProps<{
  teams: Team[]
  players: Player[]
  name: string
  teamId: string | null
}>()

const emit = defineEmits<{
  save: [name: string, teamId: string]
}>()

const isOpen = ref(false)

const { t } = useI18n()

const save = (name: string, teamId: string) => {
  emit('save', name, teamId)
  isOpen.value = false
}
</script>

<template>
  <Dialog v-model:open="isOpen">
    <Tooltip>
      <TooltipTrigger as-child>
        <DialogTrigger as-child>
          <Button
            variant="ghost"
            class="motion-press size-11 touch-manipulation rounded-full p-0"
            :aria-label="t('play.profile.open')"
          >
            <UserPen class="size-5" aria-hidden="true" />
          </Button>
        </DialogTrigger>
      </TooltipTrigger>
      <TooltipContent>{{ t('play.profile.open') }}</TooltipContent>
    </Tooltip>
    <DialogContent class="max-h-[90dvh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle class="font-heading text-xl">{{ t('play.profile.title') }}</DialogTitle>
        <DialogDescription>{{ t('play.profile.hint') }}</DialogDescription>
      </DialogHeader>
      <PlayJoinForm
        :teams
        :players
        :name
        :team-id
        :submit-label="t('play.join.save')"
        @submit="save"
      />
    </DialogContent>
  </Dialog>
</template>

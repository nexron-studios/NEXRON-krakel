import { type Ref, watch } from 'vue'
import { useSound } from '@/composables/useSound'
import { SOUNDS, soundForOutcome } from '@/data/sounds'
import { useGameStore } from '@/stores/game'

/**
 * The sounds of a turn, from the store's phase changes. It reacts to what happens, not to clicks,
 * so a turn driven from a phone sounds on the TV the same way. Watches only changes seen live:
 * a reload or coming back from the rules stays silent.
 */
export const useGameSounds = (isWinnerShown: Ref<boolean>) => {
  const store = useGameStore()
  const { play } = useSound()

  watch(
    () => store.turn.kind,
    (kind, previous) => {
      if (kind === 'memorize' && previous === 'chooseStack') return play(SOUNDS.card)
      if (kind === 'act' && previous === 'memorize') {
        return play(store.isOpenRound ? SOUNDS.openRound : SOUNDS.go)
      }
      if (store.turn.kind === 'result' && previous === 'act')
        play(soundForOutcome(store.turn.outcome))
    }
  )

  watch(isWinnerShown, (isShown) => {
    if (isShown) play(SOUNDS.fanfare)
  })
}

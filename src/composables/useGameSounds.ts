import { type Ref, watch } from 'vue'
import { useSound } from '@/composables/useSound'
import { SOUNDS, soundForOutcome, soundForRoundResult, soundForRoundStep } from '@/data/sounds'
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
      if (kind === 'roundAct' && previous === 'roundReady') return play(SOUNDS.go)
      if (store.turn.kind === 'roundResult' && previous === 'roundAct') {
        return play(soundForRoundResult(store.turn.guessed.length))
      }
      if (store.turn.kind === 'result' && previous === 'act')
        play(soundForOutcome(store.turn.outcome))
    }
  )

  // Every dealt term in the rounds mode: the store replaces the phase, so old and new compare.
  watch(
    () => store.turn,
    (turn, previous) => {
      if (turn.kind !== 'roundAct' || previous.kind !== 'roundAct') return
      const sound = soundForRoundStep(previous, turn)
      if (sound) play(sound)
    }
  )

  watch(isWinnerShown, (isShown) => {
    if (isShown) play(SOUNDS.fanfare)
  })
}

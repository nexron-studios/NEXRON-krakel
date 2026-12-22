import { type Ref, watch } from 'vue'
import { useSound } from '@/composables/useSound'
import {
  followedBy,
  SOUNDS,
  soundForTurnResult,
  soundForRoundResult,
  soundForRoundStep
} from '@/data/sounds'
import { useGameStore } from '@/stores/game'
import type { Sound } from '@/types/sound.type'
import { closesRound, isGameOver } from '@/utils/game/rounds'

/**
 * The sounds of a turn, from the store's phase changes. It reacts to what happens, not to clicks,
 * so a turn driven from a phone sounds on the TV the same way. Watches only changes seen live:
 * a reload or coming back from the rules stays silent.
 */
export const useGameSounds = (isWinnerShown: Ref<boolean>) => {
  const store = useGameStore()
  const { play } = useSound()

  // The last team of a round adds the round jingle to its tally; a win gets the fanfare instead.
  // The board is won on the tally itself, the rounds mode only once the last tally moves on.
  const playTally = (sound: Sound) => {
    const teamCount = store.teams.length
    const isWinningTally =
      store.status === 'won' ||
      (store.isRounds && isGameOver(store.turnCount + 1, teamCount, store.settings.roundCount))
    const isRoundDone = closesRound(store.turnCount, teamCount) && !isWinningTally
    play(isRoundDone ? followedBy(sound, SOUNDS.roundComplete) : sound)
  }

  watch(
    () => store.turn.kind,
    (kind, previous) => {
      if (kind === 'memorize' && previous === 'chooseStack') return play(SOUNDS.card)
      if (kind === 'act' && previous === 'memorize') {
        return play(store.isOpenRound ? SOUNDS.openRound : SOUNDS.go)
      }
      if (kind === 'roundAct' && previous === 'roundReady') return play(SOUNDS.go)
      if (store.turn.kind === 'roundResult' && previous === 'roundAct') {
        return playTally(soundForRoundResult(store.turn.guessed.length))
      }
      if (store.turn.kind === 'result' && previous === 'act') {
        playTally(soundForTurnResult(store.turn.outcome, store.turn.landed ?? null))
      }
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

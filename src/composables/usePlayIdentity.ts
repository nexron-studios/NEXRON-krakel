import { useLocalStorage } from '@vueuse/core'
import { newPlayerId } from '@/utils/play/identity'

const STORAGE_KEY = 'krake-play-player'

/** The phone's player: one id for good and the last name, so a reload rejoins as the same person. */
export const usePlayIdentity = () => {
  const identity = useLocalStorage(STORAGE_KEY, { id: newPlayerId(), name: '' })

  const rememberName = (name: string) => {
    identity.value = { ...identity.value, name }
  }

  return { identity, rememberName }
}

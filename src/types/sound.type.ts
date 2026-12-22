/** One voice of a synthesized sound; a sound is a few of them laid over each other. */
export interface SoundVoice {
  /** `noise` plays white noise through a band-pass filter centred on `frequency`. */
  wave: OscillatorType | 'noise'
  frequency: number
  /** Glides to this frequency by the end of the voice. */
  to?: number
  /** Seconds after the sound starts. */
  start: number
  duration: number
  volume?: number
  /** Wobbles the pitch: `rate` in Hz, `depth` in Hz. */
  vibrato?: { rate: number; depth: number }
  /** Low-pass cutoff in Hz, to tame buzzy waves. */
  lowpass?: number
}

export type Sound = SoundVoice[]

export interface Song {
  id: string
  name: string
  artist: string
  difficulty: number
  bpm: number
  duration: number
  audioUrl: string
  coverUrl?: string
}

export interface Note {
  id: string
  track: number
  type: 'tap' | 'hold' | 'slide'
  startTime: number
  endTime?: number
  slideDirection?: 'left' | 'right'
  hit: boolean
  hitTime?: number
  missed: boolean
}

export type HitResult = 'perfect' | 'good' | 'miss'

export interface GameState {
  isPlaying: boolean
  isPaused: boolean
  currentTime: number
  score: number
  combo: number
  maxCombo: number
  perfectCount: number
  goodCount: number
  missCount: number
  speed: number
  currentSong: Song | null
}

export interface JudgeConfig {
  perfectWindow: number
  goodWindow: number
}

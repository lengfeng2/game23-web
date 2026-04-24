import { defineStore } from 'pinia'
import type { Song, HitResult } from '@/types'

export const useGameStore = defineStore('game', {
  state: () => ({
    isPlaying: false,
    isPaused: false,
    currentTime: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    perfectCount: 0,
    goodCount: 0,
    missCount: 0,
    speed: 1.0,
    currentSong: null as Song | null,
    comboActive: false,
    lastHitResult: null as HitResult | null,
    lastHitTime: 0
  }),

  getters: {
    totalNotes: (state) => state.perfectCount + state.goodCount + state.missCount,
    accuracy: (state) => {
      const total = state.perfectCount + state.goodCount + state.missCount
      if (total === 0) return 100
      return ((state.perfectCount * 100 + state.goodCount * 70) / total).toFixed(2)
    },
    grade: (state) => {
      const acc = parseFloat(state.accuracy)
      if (acc >= 95) return 'S'
      if (acc >= 90) return 'A'
      if (acc >= 80) return 'B'
      if (acc >= 70) return 'C'
      return 'D'
    }
  },

  actions: {
    startGame(song: Song) {
      this.isPlaying = true
      this.isPaused = false
      this.currentTime = 0
      this.score = 0
      this.combo = 0
      this.maxCombo = 0
      this.perfectCount = 0
      this.goodCount = 0
      this.missCount = 0
      this.currentSong = song
      this.comboActive = false
      this.lastHitResult = null
    },

    pauseGame() {
      this.isPaused = true
    },

    resumeGame() {
      this.isPaused = false
    },

    endGame() {
      this.isPlaying = false
      this.isPaused = false
    },

    setCurrentTime(time: number) {
      this.currentTime = time
    },

    setSpeed(speed: number) {
      this.speed = speed
    },

    registerPerfect() {
      this.perfectCount++
      this.combo++
      if (this.combo > this.maxCombo) {
        this.maxCombo = this.combo
      }
      this.comboActive = true
      this.lastHitResult = 'perfect'
      this.lastHitTime = Date.now()
      
      const baseScore = 1000
      const comboBonus = Math.min(this.combo, 100) * 10
      this.score += baseScore + comboBonus
    },

    registerGood() {
      this.goodCount++
      this.combo++
      if (this.combo > this.maxCombo) {
        this.maxCombo = this.combo
      }
      this.comboActive = true
      this.lastHitResult = 'good'
      this.lastHitTime = Date.now()
      
      const baseScore = 700
      const comboBonus = Math.min(this.combo, 100) * 7
      this.score += baseScore + comboBonus
    },

    registerMiss() {
      this.missCount++
      this.combo = 0
      this.comboActive = false
      this.lastHitResult = 'miss'
      this.lastHitTime = Date.now()
    },

    reset() {
      this.isPlaying = false
      this.isPaused = false
      this.currentTime = 0
      this.score = 0
      this.combo = 0
      this.maxCombo = 0
      this.perfectCount = 0
      this.goodCount = 0
      this.missCount = 0
      this.currentSong = null
      this.speed = 1.0
      this.comboActive = false
      this.lastHitResult = null
    }
  }
})

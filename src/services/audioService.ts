import type { Song } from '@/types'

class AudioService {
  private audioContext: AudioContext | null = null
  private source: AudioBufferSourceNode | null = null
  private gainNode: GainNode | null = null
  private startTime: number = 0
  private pauseTime: number = 0
  private isPaused: boolean = false
  private currentSong: Song | null = null

  constructor() {
    this.initAudioContext()
  }

  private initAudioContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      this.gainNode = this.audioContext.createGain()
      this.gainNode.connect(this.audioContext.destination)
    }
  }

  async loadSong(song: Song): Promise<boolean> {
    try {
      this.initAudioContext()
      
      const response = await fetch(song.audioUrl)
      const arrayBuffer = await response.arrayBuffer()
      const audioBuffer = await this.audioContext!.decodeAudioData(arrayBuffer)
      
      this.currentSong = song
      return true
    } catch (error) {
      console.error('Error loading song:', error)
      return false
    }
  }

  async play(song: Song): Promise<boolean> {
    try {
      this.initAudioContext()
      
      if (this.audioContext!.state === 'suspended') {
        await this.audioContext!.resume()
      }

      if (this.currentSong?.id !== song.id || !this.isPaused) {
        const loaded = await this.loadSong(song)
        if (!loaded) return false
      }

      const response = await fetch(song.audioUrl)
      const arrayBuffer = await response.arrayBuffer()
      const audioBuffer = await this.audioContext!.decodeAudioData(arrayBuffer)

      this.source = this.audioContext!.createBufferSource()
      this.source.buffer = audioBuffer
      this.source.connect(this.gainNode!)

      const offset = this.isPaused ? this.pauseTime : 0
      this.source.start(0, offset)
      this.startTime = this.audioContext!.currentTime - offset
      this.isPaused = false
      this.currentSong = song

      return true
    } catch (error) {
      console.error('Error playing song:', error)
      return false
    }
  }

  pause() {
    if (this.source && !this.isPaused) {
      this.pauseTime = this.getCurrentTime()
      this.source.stop()
      this.isPaused = true
    }
  }

  resume(song: Song) {
    if (this.isPaused) {
      this.play(song)
    }
  }

  stop() {
    if (this.source) {
      try {
        this.source.stop()
      } catch (e) {
        // Ignore stop errors
      }
      this.source = null
    }
    this.isPaused = false
    this.pauseTime = 0
    this.currentSong = null
  }

  getCurrentTime(): number {
    if (!this.audioContext) return 0
    if (this.isPaused) return this.pauseTime
    if (!this.startTime) return 0
    return this.audioContext.currentTime - this.startTime
  }

  setVolume(volume: number) {
    if (this.gainNode) {
      this.gainNode.gain.value = Math.max(0, Math.min(1, volume))
    }
  }

  isPlaying(): boolean {
    return !!this.source && !this.isPaused
  }
}

export default new AudioService()

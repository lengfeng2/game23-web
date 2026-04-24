import type { Song, HitResult } from '@/types'

class AudioService {
  private audioContext: AudioContext | null = null
  private gainNode: GainNode | null = null
  
  private simulationMode = false
  private simulationStartTime = 0
  private simulationPauseTime = 0
  private isSimulating = false
  private isPaused = false
  
  private currentSong: Song | null = null

  constructor() {
    this.initAudioContext()
  }

  private initAudioContext() {
    try {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
        this.gainNode = this.audioContext.createGain()
        this.gainNode.connect(this.audioContext.destination)
      }
    } catch (e) {
      console.warn('Web Audio API not supported, using simulation mode')
      this.simulationMode = true
    }
  }

  async resumeContext(): Promise<void> {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume()
    }
  }

  async loadSong(song: Song): Promise<boolean> {
    try {
      this.initAudioContext()
      await this.resumeContext()
      
      try {
        const response = await fetch(song.audioUrl, {
          mode: 'cors'
        })
        
        if (!response.ok) {
          console.warn(`HTTP error! status: ${response.status}, falling back to simulation mode`)
          this.simulationMode = true
          this.currentSong = song
          return true
        }
        
        const arrayBuffer = await response.arrayBuffer()
        
        if (this.audioContext) {
          await this.audioContext.decodeAudioData(arrayBuffer)
        }
        
        this.currentSong = song
        this.simulationMode = false
        return true
      } catch (fetchError) {
        console.warn('Failed to load audio, using simulation mode:', fetchError)
        this.simulationMode = true
        this.currentSong = song
        return true
      }
    } catch (error) {
      console.error('Error in loadSong:', error)
      this.simulationMode = true
      this.currentSong = song
      return true
    }
  }

  async play(song: Song): Promise<boolean> {
    try {
      this.initAudioContext()
      await this.resumeContext()
      
      if (this.currentSong?.id !== song.id || !this.isPaused) {
        await this.loadSong(song)
      }
      
      if (this.simulationMode) {
        this.isSimulating = true
        this.isPaused = false
        if (this.simulationPauseTime > 0) {
          this.simulationStartTime = performance.now() / 1000 - this.simulationPauseTime
        } else {
          this.simulationStartTime = performance.now() / 1000
        }
        this.currentSong = song
        return true
      }
      
      try {
        const response = await fetch(song.audioUrl, { mode: 'cors' })
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const arrayBuffer = await response.arrayBuffer()
        const audioBuffer = await this.audioContext!.decodeAudioData(arrayBuffer)

        const source = this.audioContext!.createBufferSource()
        source.buffer = audioBuffer
        source.connect(this.gainNode!)

        const offset = this.isPaused ? this.simulationPauseTime : 0
        source.start(0, offset)
        
        if (this.audioContext) {
          this.simulationStartTime = this.audioContext.currentTime - offset
        }
        
        this.isPaused = false
        this.isSimulating = false
        this.currentSong = song
        this.simulationPauseTime = 0

        return true
      } catch (audioError) {
        console.warn('Audio playback failed, switching to simulation mode:', audioError)
        this.simulationMode = true
        this.isSimulating = true
        this.isPaused = false
        if (this.simulationPauseTime > 0) {
          this.simulationStartTime = performance.now() / 1000 - this.simulationPauseTime
        } else {
          this.simulationStartTime = performance.now() / 1000
        }
        this.simulationPauseTime = 0
        this.currentSong = song
        return true
      }
    } catch (error) {
      console.error('Error playing song, using simulation mode:', error)
      this.simulationMode = true
      this.isSimulating = true
      this.isPaused = false
      this.simulationStartTime = performance.now() / 1000
      this.simulationPauseTime = 0
      this.currentSong = song
      return true
    }
  }

  pause() {
    if (!this.isPaused) {
      this.simulationPauseTime = this.getCurrentTime()
      this.isPaused = true
      this.isSimulating = false
    }
  }

  async resume(song: Song): Promise<boolean> {
    if (this.isPaused) {
      return await this.play(song)
    }
    return true
  }

  stop() {
    this.isSimulating = false
    this.isPaused = false
    this.simulationPauseTime = 0
    this.simulationStartTime = 0
    this.currentSong = null
  }

  getCurrentTime(): number {
    if (this.isPaused) {
      return this.simulationPauseTime
    }
    
    if (this.simulationMode || this.isSimulating) {
      if (this.simulationStartTime > 0) {
        return (performance.now() / 1000) - this.simulationStartTime
      }
      return 0
    }
    
    if (this.audioContext && this.simulationStartTime > 0) {
      return this.audioContext.currentTime - this.simulationStartTime
    }
    
    return 0
  }

  setVolume(volume: number) {
    if (this.gainNode) {
      this.gainNode.gain.value = Math.max(0, Math.min(1, volume))
    }
  }

  isPlaying(): boolean {
    return (this.isSimulating || !this.simulationMode) && !this.isPaused
  }

  playHitSound(result: HitResult) {
    if (!this.audioContext) return
    
    try {
      const oscillator = this.audioContext.createOscillator()
      const gainNode = this.audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(this.audioContext.destination)
      
      const now = this.audioContext.currentTime
      
      switch (result) {
        case 'perfect':
          oscillator.type = 'sine'
          oscillator.frequency.setValueAtTime(880, now)
          oscillator.frequency.exponentialRampToValueAtTime(1760, now + 0.1)
          gainNode.gain.setValueAtTime(0.3, now)
          gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2)
          oscillator.start(now)
          oscillator.stop(now + 0.2)
          break
          
        case 'good':
          oscillator.type = 'triangle'
          oscillator.frequency.setValueAtTime(660, now)
          gainNode.gain.setValueAtTime(0.2, now)
          gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15)
          oscillator.start(now)
          oscillator.stop(now + 0.15)
          break
          
        case 'miss':
          oscillator.type = 'sawtooth'
          oscillator.frequency.setValueAtTime(200, now)
          oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.1)
          gainNode.gain.setValueAtTime(0.15, now)
          gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1)
          oscillator.start(now)
          oscillator.stop(now + 0.1)
          break
      }
    } catch (e) {
      console.warn('Failed to play hit sound:', e)
    }
  }

  playBeatSound() {
    if (!this.audioContext) return
    
    try {
      const oscillator = this.audioContext.createOscillator()
      const gainNode = this.audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(this.audioContext.destination)
      
      const now = this.audioContext.currentTime
      
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(110, now)
      gainNode.gain.setValueAtTime(0.1, now)
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05)
      
      oscillator.start(now)
      oscillator.stop(now + 0.05)
    } catch (e) {
      console.warn('Failed to play beat sound:', e)
    }
  }
}

export default new AudioService()

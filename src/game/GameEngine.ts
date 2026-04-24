import * as PIXI from 'pixi.js'
import type { Song, Note, HitResult } from '@/types'
import { useGameStore } from '@/stores/game'
import audioService from '@/services/audioService'

interface NoteSprite extends PIXI.Graphics {
  noteData: Note
}

interface HoldNoteSprite extends PIXI.Graphics {
  noteData: Note
  head: NoteSprite
  body: PIXI.Graphics
  active: boolean
}

type KeyState = 'up' | 'down' | 'held'

export class GameEngine {
  private app: PIXI.Application
  private container: HTMLElement
  private song: Song
  private notes: Note[] = []
  private noteSprites: Map<string, NoteSprite> = new Map()
  private holdNoteSprites: Map<string, HoldNoteSprite> = new Map()
  private keyStates: KeyState[] = ['up', 'up', 'up', 'up']
  private trackLines: PIXI.Graphics[] = []
  private judgeLine: PIXI.Graphics
  private gameStore: ReturnType<typeof useGameStore>
  
  private readonly TRACK_COUNT = 4
  private readonly PERFECT_WINDOW = 80
  private readonly GOOD_WINDOW = 150
  private readonly JUDGE_LINE_Y_RATIO = 0.85
  private readonly NOTE_HEIGHT = 30
  private readonly NOTE_WIDTH_RATIO = 0.95
  private readonly SPEED_MULTIPLIER = 0.5

  private currentTime = 0
  private animationFrame: number | null = null
  private isRunning = false
  private isDestroyed = false
  private gameStartTime = 0

  private effectContainer: PIXI.Container
  private comboText: PIXI.Text
  private hitText: PIXI.Text
  private lastHitTime = 0

  private keyDownHandler!: (e: KeyboardEvent) => void
  private keyUpHandler!: (e: KeyboardEvent) => void

  private activeHoldNoteByTrack: (Note | null)[] = [null, null, null, null]

  constructor(container: HTMLElement, song: Song) {
    this.container = container
    this.song = song
    this.gameStore = useGameStore()
    
    const rect = container.getBoundingClientRect()
    
    this.app = new PIXI.Application({
      width: rect.width,
      height: rect.height,
      backgroundColor: 0x0a0a1a,
      antialias: true
    })
    
    this.effectContainer = new PIXI.Container()
    this.app.stage.addChild(this.effectContainer)
    
    this.judgeLine = new PIXI.Graphics()
    this.initTracks()
    this.initUI()
    this.loadNotes()
    
    container.appendChild(this.app.view as any)
    
    this.createKeyHandlers()
    this.setupEventListeners()
  }

  private initTracks() {
    if (!this.app || !this.app.screen) return
    
    const { width, height } = this.app.screen
    const trackWidth = width / this.TRACK_COUNT
    const judgeLineY = height * this.JUDGE_LINE_Y_RATIO

    for (let i = 0; i < this.TRACK_COUNT; i++) {
      const line = new PIXI.Graphics()
      line.lineStyle(2, 0x333366, 0.5)
      line.moveTo(trackWidth * (i + 1), 0)
      line.lineTo(trackWidth * (i + 1), height)
      this.app.stage.addChild(line)
      this.trackLines.push(line)
    }

    this.judgeLine.lineStyle(3, 0xffffff, 1)
    this.judgeLine.moveTo(0, judgeLineY)
    this.judgeLine.lineTo(width, judgeLineY)
    this.app.stage.addChild(this.judgeLine)

    const glow = new PIXI.Graphics()
    glow.beginFill(0x00ffff, 0.1)
    glow.drawRect(0, judgeLineY - 2, width, 4)
    glow.endFill()
    this.app.stage.addChild(glow)
  }

  private initUI() {
    if (!this.app || !this.app.screen) return
    
    const { width, height } = this.app.screen
    const judgeLineY = height * this.JUDGE_LINE_Y_RATIO

    this.comboText = new PIXI.Text('', {
      fontFamily: 'Arial Black',
      fontSize: 48,
      fill: 0xffff00,
      stroke: 0x000000,
      strokeThickness: 4
    })
    this.comboText.anchor.set(0.5, 0.5)
    this.comboText.x = width / 2
    this.comboText.y = judgeLineY - 100
    this.comboText.alpha = 0
    this.effectContainer.addChild(this.comboText)

    this.hitText = new PIXI.Text('', {
      fontFamily: 'Arial Black',
      fontSize: 36,
      fill: 0xffffff,
      stroke: 0x000000,
      strokeThickness: 3
    })
    this.hitText.anchor.set(0.5, 0.5)
    this.hitText.x = width / 2
    this.hitText.y = judgeLineY - 50
    this.hitText.alpha = 0
    this.effectContainer.addChild(this.hitText)
  }

  private loadNotes() {
    this.notes = this.generateSampleNotes()
  }

  private generateSampleNotes(): Note[] {
    const notes: Note[] = []
    const duration = this.song.duration
    const bpm = this.song.bpm
    const beatInterval = 60000 / bpm
    
    let noteId = 0
    for (let time = 1000; time < duration * 1000 - 2000; time += beatInterval) {
      const track = Math.floor(Math.random() * this.TRACK_COUNT)
      const isHold = Math.random() > 0.75
      
      if (isHold) {
        const holdDuration = beatInterval * (1 + Math.random())
        notes.push({
          id: `note_${noteId++}`,
          track,
          type: 'hold',
          startTime: time,
          endTime: time + holdDuration,
          hit: false,
          missed: false
        })
      } else {
        notes.push({
          id: `note_${noteId++}`,
          track,
          type: 'tap',
          startTime: time,
          hit: false,
          missed: false
        })
      }
    }
    
    return notes.sort((a, b) => a.startTime - b.startTime)
  }

  private createKeyHandlers() {
    const keyMap: Record<string, number> = {
      'd': 0,
      'f': 1,
      'j': 2,
      'k': 3,
      'D': 0,
      'F': 1,
      'J': 2,
      'K': 3
    }

    this.keyDownHandler = (e: KeyboardEvent) => {
      if (this.isDestroyed) return
      
      const track = keyMap[e.key]
      if (track !== undefined) {
        if (this.gameStore.isPlaying && !this.gameStore.isPaused) {
          if (this.keyStates[track] === 'up') {
            this.keyStates[track] = 'down'
            this.handleTap(track)
            this.animateKeyPress(track, true)
          } else if (this.keyStates[track] === 'down') {
            this.keyStates[track] = 'held'
          }
        }
      }
      
      if (e.key === 'Escape') {
        if (this.gameStore.isPlaying) {
          if (this.gameStore.isPaused) {
            this.resume()
          } else {
            this.pause()
          }
        }
      }
    }

    this.keyUpHandler = (e: KeyboardEvent) => {
      if (this.isDestroyed) return
      
      const track = keyMap[e.key]
      if (track !== undefined) {
        this.keyStates[track] = 'up'
        
        if (this.gameStore.isPlaying && !this.gameStore.isPaused) {
          this.handleRelease(track)
          this.animateKeyPress(track, false)
        }
      }
    }
  }

  private setupEventListeners() {
    window.addEventListener('keydown', this.keyDownHandler)
    window.addEventListener('keyup', this.keyUpHandler)
  }

  private removeEventListeners() {
    window.removeEventListener('keydown', this.keyDownHandler)
    window.removeEventListener('keyup', this.keyUpHandler)
  }

  private isAppValid(): boolean {
    return !this.isDestroyed && 
           this.app !== null && 
           this.app !== undefined &&
           this.app.screen !== null &&
           this.app.screen !== undefined
  }

  private animateKeyPress(track: number, pressed: boolean) {
    if (!this.isAppValid()) return
    
    const { width, height } = this.app.screen
    const trackWidth = width / this.TRACK_COUNT
    const judgeLineY = height * this.JUDGE_LINE_Y_RATIO
    const keyHeight = 80

    const x = trackWidth * track + trackWidth * (1 - this.NOTE_WIDTH_RATIO) / 2
    const noteWidth = trackWidth * this.NOTE_WIDTH_RATIO

    if (!this.app || !this.app.stage) return

    const keyRect = this.app.stage.children.find(child => {
      if (child instanceof PIXI.Graphics && child.name === `key_${track}`) {
        return true
      }
      return false
    }) as PIXI.Graphics | undefined

    if (keyRect) {
      keyRect.clear()
      if (pressed) {
        keyRect.beginFill(0x00ffff, 0.8)
      } else {
        keyRect.beginFill(0x333366, 0.3)
      }
      keyRect.drawRect(x, judgeLineY, noteWidth, keyHeight)
      keyRect.endFill()
      keyRect.lineStyle(2, 0x6666aa, 0.8)
      keyRect.drawRect(x, judgeLineY, noteWidth, keyHeight)
    } else {
      const newKeyRect = new PIXI.Graphics()
      newKeyRect.name = `key_${track}`
      if (pressed) {
        newKeyRect.beginFill(0x00ffff, 0.8)
      } else {
        newKeyRect.beginFill(0x333366, 0.3)
      }
      newKeyRect.drawRect(x, judgeLineY, noteWidth, keyHeight)
      newKeyRect.endFill()
      newKeyRect.lineStyle(2, 0x6666aa, 0.8)
      newKeyRect.drawRect(x, judgeLineY, noteWidth, keyHeight)
      this.app.stage.addChild(newKeyRect)
    }
  }

  private handleTap(track: number) {
    if (!this.isAppValid()) return
    if (!this.gameStore.isPlaying || this.gameStore.isPaused) return
    
    const currentTime = this.gameStore.currentTime
    const judgeLineY = this.app.screen.height * this.JUDGE_LINE_Y_RATIO

    const activeNotes = this.notes.filter(note => 
      note.track === track && 
      !note.hit && 
      !note.missed &&
      Math.abs(note.startTime - currentTime) <= this.GOOD_WINDOW
    )

    if (activeNotes.length === 0) {
      return
    }

    const note = activeNotes.sort((a, b) => 
      Math.abs(a.startTime - currentTime) - Math.abs(b.startTime - currentTime)
    )[0]

    const timeDiff = currentTime - note.startTime
    const absDiff = Math.abs(timeDiff)

    let result: HitResult

    if (absDiff <= this.PERFECT_WINDOW) {
      result = 'perfect'
      this.gameStore.registerPerfect()
    } else if (absDiff <= this.GOOD_WINDOW) {
      result = 'good'
      this.gameStore.registerGood()
    } else {
      return
    }

    note.hit = true
    note.hitTime = currentTime

    if (note.type === 'hold') {
      this.activeHoldNoteByTrack[track] = note
      
      const holdSprite = this.holdNoteSprites.get(note.id)
      if (holdSprite) {
        holdSprite.active = true
        this.animateHoldHead(note, true)
      }
    } else {
      const sprite = this.noteSprites.get(note.id)
      if (sprite) {
        this.animateNoteHit(sprite, result)
        this.noteSprites.delete(note.id)
      }
    }

    audioService.playHitSound(result)
    this.showHitEffect(result, track)
    this.showCombo()
  }

  private handleRelease(track: number) {
    if (!this.isAppValid()) return
    if (!this.gameStore.isPlaying || this.gameStore.isPaused) return
    
    const currentTime = this.gameStore.currentTime

    const activeHoldNote = this.activeHoldNoteByTrack[track]
    if (activeHoldNote && activeHoldNote.type === 'hold' && activeHoldNote.hit && !activeHoldNote.missed) {
      const holdSprite = this.holdNoteSprites.get(activeHoldNote.id)
      
      if (holdSprite && holdSprite.active) {
        holdSprite.active = false
        this.animateHoldHead(activeHoldNote, false)

        if (activeHoldNote.endTime) {
          const endTimeDiff = Math.abs(currentTime - activeHoldNote.endTime)
          
          if (endTimeDiff <= this.PERFECT_WINDOW) {
            this.gameStore.registerPerfect()
            audioService.playHitSound('perfect')
            this.showHitEffect('perfect', track)
            this.showCombo()
          } else if (endTimeDiff <= this.GOOD_WINDOW) {
            this.gameStore.registerGood()
            audioService.playHitSound('good')
            this.showHitEffect('good', track)
            this.showCombo()
          } else {
            activeHoldNote.missed = true
            this.gameStore.registerMiss()
            audioService.playHitSound('miss')
            this.showHitEffect('miss', track)
          }

          if (holdSprite.head) {
            const result: HitResult = endTimeDiff <= this.PERFECT_WINDOW ? 'perfect' : 
                                     endTimeDiff <= this.GOOD_WINDOW ? 'good' : 'miss'
            this.animateNoteHit(holdSprite.head, result)
          }
          this.holdNoteSprites.delete(activeHoldNote.id)
        }

        this.activeHoldNoteByTrack[track] = null
      }
    }

    this.activeHoldNoteByTrack[track] = null
  }

  private animateNoteHit(sprite: NoteSprite, result: HitResult) {
    const colors = {
      perfect: 0xffff00,
      good: 0x00ff00,
      miss: 0xff0000
    }

    sprite.tint = colors[result]
    sprite.scale.set(1.5)
    sprite.alpha = 0.5

    setTimeout(() => {
      if (!this.isDestroyed && this.app && this.app.stage && this.app.stage.children.includes(sprite)) {
        this.app.stage.removeChild(sprite)
      }
    }, 100)
  }

  private animateHoldHead(note: Note, active: boolean) {
    if (!this.isAppValid()) return
    
    const sprite = this.holdNoteSprites.get(note.id)
    if (sprite && sprite.head) {
      if (active) {
        sprite.head.tint = 0x00ffff
        sprite.head.scale.set(1.2)
      } else {
        sprite.head.tint = 0xffffff
        sprite.head.scale.set(1)
      }
    }
  }

  private showHitEffect(result: HitResult, track: number) {
    if (!this.isAppValid()) return
    
    const now = Date.now()
    if (now - this.lastHitTime < 100) return
    this.lastHitTime = now

    const texts = {
      perfect: 'PERFECT!',
      good: 'GOOD',
      miss: 'MISS'
    }

    const colors = {
      perfect: 0xffff00,
      good: 0x00ff00,
      miss: 0xff0000
    }

    this.hitText.text = texts[result]
    this.hitText.style.fill = colors[result]
    this.hitText.alpha = 1
    this.hitText.scale.set(1)

    const judgeLineY = this.app.screen.height * this.JUDGE_LINE_Y_RATIO

    const animate = () => {
      if (this.isDestroyed) return
      
      if (this.hitText.alpha > 0) {
        this.hitText.alpha -= 0.05
        this.hitText.y -= 1
        this.hitText.scale.x += 0.01
        this.hitText.scale.y += 0.01
        requestAnimationFrame(animate)
      } else {
        if (this.app && this.app.screen) {
          this.hitText.y = judgeLineY - 50
        }
      }
    }
    animate()
  }

  private showCombo() {
    if (this.gameStore.combo < 2) return
    if (!this.isAppValid()) return

    this.comboText.text = `${this.gameStore.combo} COMBO`
    this.comboText.alpha = 1
    this.comboText.scale.set(1)

    const animate = () => {
      if (this.isDestroyed) return
      
      if (this.comboText.alpha > 0) {
        this.comboText.alpha -= 0.03
        this.comboText.scale.x += 0.005
        this.comboText.scale.y += 0.005
        requestAnimationFrame(animate)
      }
    }
    animate()
  }

  private createNoteSprite(note: Note): NoteSprite {
    if (!this.isAppValid()) {
      throw new Error('App is not valid')
    }
    
    const { width } = this.app.screen
    const trackWidth = width / this.TRACK_COUNT
    
    const x = trackWidth * note.track + trackWidth * (1 - this.NOTE_WIDTH_RATIO) / 2
    const noteWidth = trackWidth * this.NOTE_WIDTH_RATIO

    const sprite = new PIXI.Graphics() as NoteSprite
    sprite.noteData = note

    const colors = [0xff6b6b, 0xffd93d, 0x6bcb77, 0x4d96ff]
    const color = colors[note.track]

    sprite.beginFill(color, 0.9)
    sprite.drawRoundedRect(x, 0, noteWidth, this.NOTE_HEIGHT, 8)
    sprite.endFill()

    sprite.lineStyle(2, 0xffffff, 0.5)
    sprite.drawRoundedRect(x, 0, noteWidth, this.NOTE_HEIGHT, 8)

    sprite.y = -this.NOTE_HEIGHT

    return sprite
  }

  private createHoldNoteSprite(note: Note): HoldNoteSprite {
    if (!this.isAppValid()) {
      throw new Error('App is not valid')
    }
    
    const { width } = this.app.screen
    const trackWidth = width / this.TRACK_COUNT
    
    const x = trackWidth * note.track + trackWidth * (1 - this.NOTE_WIDTH_RATIO) / 2
    const noteWidth = trackWidth * this.NOTE_WIDTH_RATIO

    const sprite = new PIXI.Graphics() as HoldNoteSprite
    sprite.noteData = note
    sprite.active = false

    const colors = [0xff6b6b, 0xffd93d, 0x6bcb77, 0x4d96ff]
    const color = colors[note.track]

    let holdDuration = 0
    if (note.endTime) {
      holdDuration = (note.endTime - note.startTime) * this.gameStore.speed * this.SPEED_MULTIPLIER
    }

    const body = new PIXI.Graphics()
    body.beginFill(color, 0.6)
    body.drawRect(x + 5, 0, noteWidth - 10, holdDuration)
    body.endFill()
    body.lineStyle(1, 0xffffff, 0.3)
    body.drawRect(x + 5, 0, noteWidth - 10, holdDuration)
    sprite.addChild(body)
    sprite.body = body

    const head = new PIXI.Graphics() as NoteSprite
    head.noteData = note
    head.beginFill(color, 0.9)
    head.drawRoundedRect(x, 0, noteWidth, this.NOTE_HEIGHT, 8)
    head.endFill()
    head.lineStyle(2, 0xffffff, 0.5)
    head.drawRoundedRect(x, 0, noteWidth, this.NOTE_HEIGHT, 8)
    sprite.addChild(head)
    sprite.head = head

    head.y = -this.NOTE_HEIGHT

    return sprite
  }

  private update(currentTime: number) {
    if (!this.isAppValid()) return
    
    const { height } = this.app.screen
    const judgeLineY = height * this.JUDGE_LINE_Y_RATIO
    const speed = this.gameStore.speed * this.SPEED_MULTIPLIER

    for (const note of this.notes) {
      if (note.hit || note.missed) continue

      const noteSprite = this.noteSprites.get(note.id)
      const holdSprite = this.holdNoteSprites.get(note.id)

      const startY = judgeLineY - (note.startTime - currentTime) * speed

      if (note.type === 'hold') {
        if (!holdSprite) {
          try {
            const newSprite = this.createHoldNoteSprite(note)
            this.holdNoteSprites.set(note.id, newSprite)
            this.app.stage.addChild(newSprite)
          } catch (e) {
            console.warn('Failed to create hold note sprite:', e)
            continue
          }
        }
        
        const sprite = this.holdNoteSprites.get(note.id)
        if (sprite) {
          sprite.y = startY
          
          if (sprite.active && note.endTime) {
            const headY = judgeLineY - (note.endTime - currentTime) * speed
            sprite.head.y = Math.min(headY - sprite.y, 0)
          }
          
          if (startY > height + 100) {
            if (!note.hit) {
              note.missed = true
              this.gameStore.registerMiss()
              audioService.playHitSound('miss')
              this.showHitEffect('miss', note.track)
            }
            if (this.app.stage.children.includes(sprite)) {
              this.app.stage.removeChild(sprite)
            }
            this.holdNoteSprites.delete(note.id)
            
            if (this.activeHoldNoteByTrack[note.track]?.id === note.id) {
              this.activeHoldNoteByTrack[note.track] = null
            }
          }
        }
      } else {
        if (!noteSprite) {
          try {
            const newSprite = this.createNoteSprite(note)
            this.noteSprites.set(note.id, newSprite)
            this.app.stage.addChild(newSprite)
          } catch (e) {
            console.warn('Failed to create note sprite:', e)
            continue
          }
        }
        
        const sprite = this.noteSprites.get(note.id)
        if (sprite) {
          sprite.y = startY
          
          if (startY > judgeLineY + this.GOOD_WINDOW * speed) {
            if (!note.hit) {
              note.missed = true
              this.gameStore.registerMiss()
              audioService.playHitSound('miss')
              this.showHitEffect('miss', note.track)
            }
            if (this.app.stage.children.includes(sprite)) {
              this.app.stage.removeChild(sprite)
            }
            this.noteSprites.delete(note.id)
          }
        }
      }
    }

    for (const note of this.notes) {
      if (note.type === 'hold' && note.hit && note.endTime && !note.missed) {
        const holdSprite = this.holdNoteSprites.get(note.id)
        if (holdSprite && holdSprite.active) {
          const isKeyStillHeld = this.keyStates[note.track] === 'down' || this.keyStates[note.track] === 'held'
          
          if (!isKeyStillHeld) {
            holdSprite.active = false
            this.animateHoldHead(note, false)
            
            if (this.activeHoldNoteByTrack[note.track]?.id === note.id) {
              this.activeHoldNoteByTrack[note.track] = null
            }
          }
          
          if (currentTime > note.endTime + this.GOOD_WINDOW) {
            note.missed = true
            this.gameStore.registerMiss()
            audioService.playHitSound('miss')
            holdSprite.active = false
            this.showHitEffect('miss', note.track)
            
            if (this.activeHoldNoteByTrack[note.track]?.id === note.id) {
              this.activeHoldNoteByTrack[note.track] = null
            }
          }
        }
      }
    }
  }

  private getGameTime(): number {
    const audioTime = audioService.getCurrentTime() * 1000
    const internalTime = this.gameStartTime > 0 
      ? (performance.now() / 1000 - this.gameStartTime) * 1000 
      : 0
    
    return Math.max(audioTime, internalTime)
  }

  private gameLoop = () => {
    if (!this.isRunning || this.isDestroyed) return
    if (!this.isAppValid()) return

    const currentTime = this.getGameTime()
    this.currentTime = currentTime
    this.gameStore.setCurrentTime(this.currentTime)

    this.update(this.currentTime)

    const allNotesProcessed = this.notes.every(note => note.hit || note.missed)
    const songEndTime = this.song.duration * 1000

    if (allNotesProcessed && currentTime >= songEndTime - 500) {
      this.endGame()
      return
    }

    if (!this.gameStore.isPaused) {
      this.animationFrame = requestAnimationFrame(this.gameLoop)
    }
  }

  async start(): Promise<boolean> {
    if (this.isDestroyed) return false
    
    this.isRunning = true
    this.gameStore.startGame(this.song)
    
    try {
      await audioService.play(this.song)
    } catch (e) {
      console.warn('Audio playback issue, continuing with internal timer:', e)
    }
    
    this.gameStartTime = performance.now() / 1000
    
    this.gameLoop()
    return true
  }

  pause() {
    if (this.isDestroyed) return
    
    this.isRunning = false
    this.gameStore.pauseGame()
    audioService.pause()
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame)
      this.animationFrame = null
    }
  }

  async resume() {
    if (this.isDestroyed) return
    
    this.isRunning = true
    this.gameStore.resumeGame()
    try {
      await audioService.resume(this.song)
    } catch (e) {
      console.warn('Audio resume issue:', e)
    }
    this.gameStartTime = performance.now() / 1000 - this.gameStore.currentTime / 1000
    this.gameLoop()
  }

  endGame() {
    if (this.isDestroyed) return
    
    this.isRunning = false
    this.gameStore.endGame()
    audioService.stop()
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame)
      this.animationFrame = null
    }
  }

  destroy() {
    if (this.isDestroyed) return
    
    this.isDestroyed = true
    this.isRunning = false
    
    this.removeEventListeners()
    
    audioService.stop()
    
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame)
      this.animationFrame = null
    }
    
    this.activeHoldNoteByTrack = [null, null, null, null]
    
    try {
      if (this.app) {
        this.app.destroy(true)
      }
    } catch (e) {
      console.warn('Error during app destruction:', e)
    }
  }
}

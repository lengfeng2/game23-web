<template>
  <div class="game-page" ref="gameContainer">
    <div class="game-ui" v-if="!gameStore.isPaused">
      <div class="score-display">
        <div class="score-label">分数</div>
        <div class="score-value">{{ formattedScore }}</div>
      </div>
      
      <div class="combo-display" v-if="gameStore.combo >= 2">
        <div class="combo-value">{{ gameStore.combo }}</div>
        <div class="combo-label">COMBO</div>
      </div>
      
      <div class="stats-display">
        <div class="stat-item">
          <span class="stat-perfect">P: {{ gameStore.perfectCount }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-good">G: {{ gameStore.goodCount }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-miss">M: {{ gameStore.missCount }}</span>
        </div>
      </div>
      
      <button class="pause-btn" @click="pauseGame">
        ⏸ 暂停
      </button>
    </div>

    <div class="pause-overlay" v-if="gameStore.isPaused && gameStore.isPlaying">
      <div class="pause-menu">
        <h2 class="pause-title">游戏暂停</h2>
        
        <div class="pause-stats">
          <p>当前分数: {{ formattedScore }}</p>
          <p>最高连击: {{ gameStore.maxCombo }}</p>
          <p>Perfect: {{ gameStore.perfectCount }}</p>
          <p>Good: {{ gameStore.goodCount }}</p>
          <p>Miss: {{ gameStore.missCount }}</p>
        </div>
        
        <div class="pause-buttons">
          <button class="resume-btn" @click="resumeGame">
            ▶ 继续游戏
          </button>
          <button class="restart-btn" @click="restartGame">
            🔄 重新开始
          </button>
          <button class="exit-btn" @click="exitGame">
            🚪 退出
          </button>
        </div>
      </div>
    </div>

    <div class="game-ended" v-if="!gameStore.isPlaying && gameEnded">
      <div class="ended-menu">
        <h2 class="ended-title">正在结算...</h2>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useGameStore } from '@/stores/game'
import { GameEngine } from '@/game/GameEngine'
import type { Song } from '@/types'

const router = useRouter()
const route = useRoute()
const gameStore = useGameStore()

const gameContainer = ref<HTMLElement | null>(null)
let gameEngine: GameEngine | null = null
const gameEnded = ref(false)

const songs: Song[] = [
  {
    id: '1',
    name: '电光火石',
    artist: 'CyberBeat',
    difficulty: 1,
    bpm: 120,
    duration: 120,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
  },
  {
    id: '2',
    name: '霓虹之夜',
    artist: 'Neon Dreams',
    difficulty: 2,
    bpm: 140,
    duration: 150,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
  },
  {
    id: '3',
    name: '未来战士',
    artist: 'SynthWave',
    difficulty: 3,
    bpm: 160,
    duration: 180,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
  },
  {
    id: '4',
    name: '星际遨游',
    artist: 'Cosmic Pulse',
    difficulty: 2,
    bpm: 130,
    duration: 135,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'
  },
  {
    id: '5',
    name: '极限挑战',
    artist: 'Hardcore Master',
    difficulty: 3,
    bpm: 180,
    duration: 160,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3'
  },
  {
    id: '6',
    name: '月光漫步',
    artist: 'Luna Echo',
    difficulty: 1,
    bpm: 100,
    duration: 110,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3'
  }
]

const formattedScore = computed(() => {
  return gameStore.score.toLocaleString()
})

const initGame = async () => {
  const songId = route.query.songId as string
  const song = songs.find(s => s.id === songId)
  
  if (!song || !gameContainer.value) {
    router.push('/song-select')
    return
  }

  gameEngine = new GameEngine(gameContainer.value, song)
  const success = await gameEngine.start()
  
  if (!success) {
    console.error('Failed to start game')
    router.push('/song-select')
  }
}

const pauseGame = () => {
  if (gameEngine) {
    gameEngine.pause()
  }
}

const resumeGame = () => {
  if (gameEngine) {
    gameEngine.resume()
  }
}

const restartGame = () => {
  if (gameEngine) {
    gameEngine.destroy()
  }
  gameStore.reset()
  gameEnded.value = false
  initGame()
}

const exitGame = () => {
  if (gameEngine) {
    gameEngine.destroy()
  }
  gameStore.reset()
  router.push('/song-select')
}

const goToResult = () => {
  if (gameEngine) {
    gameEngine.destroy()
  }
  router.push('/result')
}

watch(() => gameStore.isPlaying, (isPlaying) => {
  if (!isPlaying && !gameStore.isPaused) {
    gameEnded.value = true
    setTimeout(() => {
      goToResult()
    }, 1500)
  }
})

onMounted(() => {
  initGame()
})

onUnmounted(() => {
  if (gameEngine) {
    gameEngine.destroy()
  }
})
</script>

<style scoped>
.game-page {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.game-ui {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  pointer-events: none;
  padding: 20px;
}

.score-display {
  position: absolute;
  top: 20px;
  left: 20px;
  background: rgba(0, 0, 0, 0.5);
  padding: 15px 25px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.score-label {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 5px;
}

.score-value {
  font-size: 1.8rem;
  font-weight: bold;
  color: #fff;
  text-shadow: 0 0 10px rgba(102, 126, 234, 0.8);
}

.combo-display {
  position: absolute;
  top: 50%;
  left: 20px;
  transform: translateY(-50%);
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 107, 107, 0.2));
  padding: 20px 30px;
  border-radius: 15px;
  border: 2px solid rgba(255, 215, 0, 0.5);
  animation: comboPulse 0.5s ease-in-out infinite alternate;
}

@keyframes comboPulse {
  from {
    transform: translateY(-50%) scale(1);
  }
  to {
    transform: translateY(-50%) scale(1.05);
  }
}

.combo-value {
  font-size: 3rem;
  font-weight: 900;
  color: #ffd700;
  text-shadow: 0 0 20px rgba(255, 215, 0, 0.8);
}

.combo-label {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.8);
  letter-spacing: 3px;
  margin-top: 5px;
}

.stats-display {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 20px;
  background: rgba(0, 0, 0, 0.5);
  padding: 10px 20px;
  border-radius: 8px;
}

.stat-item {
  font-size: 1rem;
  font-weight: bold;
}

.stat-perfect {
  color: #ffff00;
}

.stat-good {
  color: #00ff00;
}

.stat-miss {
  color: #ff0000;
}

.pause-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 12px 25px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #fff;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s;
  pointer-events: auto;
}

.pause-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.5);
}

.pause-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.pause-menu {
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  padding: 40px 60px;
  border-radius: 20px;
  border: 2px solid rgba(255, 255, 255, 0.1);
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.pause-title {
  font-size: 2rem;
  color: #fff;
  margin: 0 0 30px 0;
  text-shadow: 0 0 20px rgba(102, 126, 234, 0.8);
}

.pause-stats {
  margin-bottom: 30px;
  padding: 20px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 10px;
}

.pause-stats p {
  color: rgba(255, 255, 255, 0.8);
  margin: 10px 0;
  font-size: 1.1rem;
}

.pause-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.resume-btn,
.restart-btn,
.exit-btn {
  padding: 15px 40px;
  font-size: 1.1rem;
  font-weight: bold;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
}

.resume-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.resume-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.5);
}

.restart-btn {
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%);
  color: #fff;
}

.restart-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 10px 30px rgba(255, 107, 107, 0.5);
}

.exit-btn {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.exit-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.05);
}

.game-ended {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.ended-menu {
  text-align: center;
}

.ended-title {
  font-size: 2rem;
  color: #fff;
  animation: fadeInUp 0.5s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

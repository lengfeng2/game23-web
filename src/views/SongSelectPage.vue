<template>
  <div class="song-select-page">
    <div class="header">
      <button class="back-btn" @click="goBack">
        ← 返回
      </button>
      <h1 class="page-title">选择歌曲</h1>
      <div class="speed-control">
        <span>速度: {{ formattedSpeed }}</span>
        <input 
          type="range" 
          :value="speed" 
          @input="updateSpeed"
          min="0.5" 
          max="2.0" 
          step="0.1"
          class="speed-slider"
        />
      </div>
    </div>

    <div class="songs-container">
      <div 
        v-for="song in songs" 
        :key="song.id"
        class="song-card"
        :class="{ selected: selectedSong?.id === song.id }"
        @click="selectSong(song)"
      >
        <div class="song-cover" :style="{ background: getCoverGradient(song.id) }">
          <div class="play-icon">♪</div>
        </div>
        <div class="song-info">
          <h3 class="song-name">{{ song.name }}</h3>
          <p class="song-artist">{{ song.artist }}</p>
          <div class="song-stats">
            <span class="stat">
              <span class="stat-label">难度</span>
              <span class="stat-value difficulty" :class="'level-' + song.difficulty">
                {{ getDifficultyText(song.difficulty) }}
              </span>
            </span>
            <span class="stat">
              <span class="stat-label">BPM</span>
              <span class="stat-value">{{ song.bpm }}</span>
            </span>
            <span class="stat">
              <span class="stat-label">时长</span>
              <span class="stat-value">{{ formatDuration(song.duration) }}</span>
            </span>
          </div>
        </div>
        <div class="song-indicator" v-if="selectedSong?.id === song.id">
          ✓
        </div>
      </div>
    </div>

    <div class="footer">
      <button 
        class="start-game-btn"
        :class="{ disabled: !selectedSong }"
        @click="startGame"
        :disabled="!selectedSong"
      >
        开始游戏
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import type { Song } from '@/types'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const gameStore = useGameStore()

const songs = ref<Song[]>([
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
])

const selectedSong = ref<Song | null>(null)
const speed = ref(1.0)

const formattedSpeed = computed(() => {
  return `${speed.value.toFixed(1)}x`
})

const goBack = () => {
  router.push('/')
}

const selectSong = (song: Song) => {
  selectedSong.value = song
}

const updateSpeed = (e: Event) => {
  const target = e.target as HTMLInputElement
  speed.value = parseFloat(target.value)
}

const getDifficultyText = (level: number) => {
  const texts = ['', '简单', '普通', '困难']
  return texts[level] || '未知'
}

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const getCoverGradient = (id: string) => {
  const gradients = [
    'linear-gradient(135deg, #ff6b6b, #ffa500)',
    'linear-gradient(135deg, #4d96ff, #00ffff)',
    'linear-gradient(135deg, #ff00ff, #ff69b4)',
    'linear-gradient(135deg, #00ff00, #32cd32)',
    'linear-gradient(135deg, #ff4500, #ff6347)',
    'linear-gradient(135deg, #9370db, #8a2be2)'
  ]
  const index = (parseInt(id) - 1) % gradients.length
  return gradients[index]
}

const startGame = () => {
  if (!selectedSong.value) return
  
  gameStore.setSpeed(speed.value)
  router.push({
    path: '/game',
    query: { songId: selectedSong.value.id }
  })
}
</script>

<style scoped>
.song-select-page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 40px;
  background: rgba(0, 0, 0, 0.3);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.back-btn {
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #fff;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.4);
}

.page-title {
  font-size: 1.8rem;
  color: #fff;
  margin: 0;
}

.speed-control {
  display: flex;
  align-items: center;
  gap: 15px;
  color: #fff;
  font-size: 1rem;
}

.speed-slider {
  width: 150px;
  height: 6px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.2);
  outline: none;
  -webkit-appearance: none;
}

.speed-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  cursor: pointer;
  box-shadow: 0 0 10px rgba(102, 126, 234, 0.5);
}

.songs-container {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  padding: 30px 40px;
  overflow-y: auto;
}

.song-card {
  display: flex;
  align-items: center;
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  overflow: hidden;
}

.song-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.05), transparent);
  transition: left 0.5s;
}

.song-card:hover {
  transform: translateY(-5px);
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(102, 126, 234, 0.5);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.2);
}

.song-card:hover::before {
  left: 100%;
}

.song-card.selected {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.1);
  box-shadow: 0 0 20px rgba(102, 126, 234, 0.3);
}

.song-cover {
  width: 100px;
  height: 100px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  flex-shrink: 0;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
}

.play-icon {
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
}

.song-info {
  flex: 1;
  margin-left: 20px;
}

.song-name {
  font-size: 1.3rem;
  color: #fff;
  margin: 0 0 5px 0;
}

.song-artist {
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 15px 0;
}

.song-stats {
  display: flex;
  gap: 20px;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.stat-label {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.5);
}

.stat-value {
  font-size: 1rem;
  color: #fff;
  font-weight: bold;
}

.difficulty.level-1 {
  color: #6bcb77;
}

.difficulty.level-2 {
  color: #ffd93d;
}

.difficulty.level-3 {
  color: #ff6b6b;
}

.song-indicator {
  position: absolute;
  top: 10px;
  right: 15px;
  width: 30px;
  height: 30px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: bold;
  font-size: 1rem;
}

.footer {
  padding: 20px 40px;
  background: rgba(0, 0, 0, 0.3);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: center;
}

.start-game-btn {
  padding: 15px 60px;
  font-size: 1.2rem;
  font-weight: bold;
  color: #fff;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s;
  letter-spacing: 2px;
}

.start-game-btn:hover:not(.disabled) {
  transform: scale(1.05);
  box-shadow: 0 10px 40px rgba(102, 126, 234, 0.5);
}

.start-game-btn.disabled {
  background: rgba(255, 255, 255, 0.1);
  cursor: not-allowed;
  opacity: 0.5;
}

.songs-container::-webkit-scrollbar {
  width: 8px;
}

.songs-container::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
}

.songs-container::-webkit-scrollbar-thumb {
  background: rgba(102, 126, 234, 0.5);
  border-radius: 4px;
}

.songs-container::-webkit-scrollbar-thumb:hover {
  background: rgba(102, 126, 234, 0.7);
}
</style>

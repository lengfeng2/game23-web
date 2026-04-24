<template>
  <div class="result-page">
    <div class="result-container">
      <h1 class="result-title">游戏结算</h1>
      
      <div class="grade-display">
        <div class="grade" :class="'grade-' + gameStore.grade">
          {{ gameStore.grade }}
        </div>
      </div>
      
      <div class="score-summary">
        <div class="total-score">
          <div class="score-label">总分</div>
          <div class="score-value">{{ formattedScore }}</div>
        </div>
        
        <div class="accuracy-display">
          <div class="accuracy-label">准确率</div>
          <div class="accuracy-value">{{ gameStore.accuracy }}%</div>
        </div>
      </div>
      
      <div class="details-section">
        <h3 class="details-title">详细数据</h3>
        
        <div class="stats-grid">
          <div class="stat-card perfect">
            <div class="stat-icon">✓</div>
            <div class="stat-info">
              <div class="stat-name">Perfect</div>
              <div class="stat-number">{{ gameStore.perfectCount }}</div>
            </div>
          </div>
          
          <div class="stat-card good">
            <div class="stat-icon">○</div>
            <div class="stat-info">
              <div class="stat-name">Good</div>
              <div class="stat-number">{{ gameStore.goodCount }}</div>
            </div>
          </div>
          
          <div class="stat-card miss">
            <div class="stat-icon">✗</div>
            <div class="stat-info">
              <div class="stat-name">Miss</div>
              <div class="stat-number">{{ gameStore.missCount }}</div>
            </div>
          </div>
          
          <div class="stat-card combo">
            <div class="stat-icon">🔥</div>
            <div class="stat-info">
              <div class="stat-name">最高连击</div>
              <div class="stat-number">{{ gameStore.maxCombo }}</div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="action-buttons">
        <button class="retry-btn" @click="retryGame">
          🔄 再来一局
        </button>
        
        <button class="select-btn" @click="goToSelect">
          🎵 选择歌曲
        </button>
        
        <button class="home-btn" @click="goToHome">
          🏠 返回首页
        </button>
      </div>
    </div>
    
    <div class="background-effects">
      <div class="particle" v-for="i in 20" :key="i" :style="getParticleStyle(i)"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const gameStore = useGameStore()

const formattedScore = computed(() => {
  return gameStore.score.toLocaleString()
})

const getParticleStyle = (index: number) => {
  const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff00ff', '#00ffff']
  const color = colors[index % colors.length]
  const left = Math.random() * 100
  const delay = Math.random() * 5
  const duration = 3 + Math.random() * 2
  
  return {
    backgroundColor: color,
    left: `${left}%`,
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`
  }
}

const retryGame = () => {
  router.go(-1)
}

const goToSelect = () => {
  gameStore.reset()
  router.push('/song-select')
}

const goToHome = () => {
  gameStore.reset()
  router.push('/')
}
</script>

<style scoped>
.result-page {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  overflow: hidden;
}

.result-container {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
  padding: 50px 60px;
  border-radius: 30px;
  border: 2px solid rgba(255, 255, 255, 0.1);
  text-align: center;
  z-index: 10;
  max-width: 600px;
  width: 90%;
  animation: slideUp 0.6s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(50px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.result-title {
  font-size: 2.5rem;
  color: #fff;
  margin: 0 0 30px 0;
  text-shadow: 0 0 20px rgba(102, 126, 234, 0.8);
  letter-spacing: 3px;
}

.grade-display {
  margin-bottom: 30px;
}

.grade {
  font-size: 8rem;
  font-weight: 900;
  line-height: 1;
  animation: gradePulse 1.5s ease-in-out infinite;
}

.grade.grade-S {
  background: linear-gradient(135deg, #ffd700, #ffed4e, #ffd700);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter: drop-shadow(0 0 30px rgba(255, 215, 0, 0.8));
}

.grade.grade-A {
  background: linear-gradient(135deg, #00ff00, #7fff00, #00ff00);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter: drop-shadow(0 0 30px rgba(0, 255, 0, 0.8));
}

.grade.grade-B {
  background: linear-gradient(135deg, #00bfff, #1e90ff, #00bfff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter: drop-shadow(0 0 30px rgba(0, 191, 255, 0.8));
}

.grade.grade-C {
  background: linear-gradient(135deg, #ff6b6b, #ff8e53, #ff6b6b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter: drop-shadow(0 0 30px rgba(255, 107, 107, 0.8));
}

.grade.grade-D {
  background: linear-gradient(135deg, #808080, #a9a9a9, #808080);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter: drop-shadow(0 0 20px rgba(128, 128, 128, 0.6));
}

@keyframes gradePulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

.score-summary {
  display: flex;
  justify-content: center;
  gap: 60px;
  margin-bottom: 40px;
}

.total-score,
.accuracy-display {
  background: rgba(255, 255, 255, 0.05);
  padding: 20px 30px;
  border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.score-label,
.accuracy-label {
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 8px;
  letter-spacing: 2px;
}

.score-value {
  font-size: 2.5rem;
  font-weight: bold;
  color: #fff;
  text-shadow: 0 0 15px rgba(102, 126, 234, 0.8);
}

.accuracy-value {
  font-size: 2.5rem;
  font-weight: bold;
  color: #00ff88;
  text-shadow: 0 0 15px rgba(0, 255, 136, 0.8);
}

.details-section {
  margin-bottom: 40px;
}

.details-title {
  font-size: 1.2rem;
  color: rgba(255, 255, 255, 0.7);
  margin: 0 0 20px 0;
  letter-spacing: 2px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 15px 20px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
  transition: transform 0.3s;
}

.stat-card:hover {
  transform: translateY(-3px);
}

.stat-card.perfect {
  border-color: rgba(255, 255, 0, 0.3);
  background: rgba(255, 255, 0, 0.05);
}

.stat-card.good {
  border-color: rgba(0, 255, 0, 0.3);
  background: rgba(0, 255, 0, 0.05);
}

.stat-card.miss {
  border-color: rgba(255, 0, 0, 0.3);
  background: rgba(255, 0, 0, 0.05);
}

.stat-card.combo {
  border-color: rgba(255, 107, 107, 0.3);
  background: rgba(255, 107, 107, 0.05);
}

.stat-icon {
  font-size: 1.8rem;
  margin-right: 15px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
}

.stat-card.perfect .stat-icon {
  background: rgba(255, 255, 0, 0.2);
  color: #ffff00;
}

.stat-card.good .stat-icon {
  background: rgba(0, 255, 0, 0.2);
  color: #00ff00;
}

.stat-card.miss .stat-icon {
  background: rgba(255, 0, 0, 0.2);
  color: #ff0000;
}

.stat-card.combo .stat-icon {
  background: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
}

.stat-info {
  text-align: left;
}

.stat-name {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 3px;
}

.stat-number {
  font-size: 1.5rem;
  font-weight: bold;
  color: #fff;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.retry-btn,
.select-btn,
.home-btn {
  padding: 15px 40px;
  font-size: 1.1rem;
  font-weight: bold;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  letter-spacing: 1px;
}

.retry-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.retry-btn:hover {
  transform: scale(1.03);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.5);
}

.select-btn {
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%);
  color: #fff;
}

.select-btn:hover {
  transform: scale(1.03);
  box-shadow: 0 10px 30px rgba(255, 107, 107, 0.5);
}

.home-btn {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.home-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.03);
}

.background-effects {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
}

.particle {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  top: 100%;
  animation: floatUp 5s ease-in infinite;
  opacity: 0;
}

@keyframes floatUp {
  0% {
    opacity: 0;
    transform: translateY(0) scale(1);
  }
  10% {
    opacity: 0.8;
  }
  90% {
    opacity: 0.8;
  }
  100% {
    opacity: 0;
    transform: translateY(-100vh) scale(0);
  }
}
</style>

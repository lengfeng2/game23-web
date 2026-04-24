<template>
  <div class="start-page">
    <div class="content">
      <h1 class="title">节奏大师</h1>
      <p class="subtitle">音乐节奏游戏</p>
      
      <div class="instructions">
        <p>按键说明：</p>
        <div class="keys">
          <span class="key">D</span>
          <span class="key">F</span>
          <span class="key">J</span>
          <span class="key">K</span>
        </div>
        <p>按 ESC 暂停游戏</p>
      </div>
      
      <button class="start-btn" @click="startGame">
        开始游戏
      </button>
    </div>
    
    <div class="background-effects">
      <div class="line line-1"></div>
      <div class="line line-2"></div>
      <div class="line line-3"></div>
      <div class="line line-4"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const startGame = () => {
  router.push('/song-select')
}
</script>

<style scoped>
.start-page {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.content {
  text-align: center;
  z-index: 10;
  position: relative;
}

.title {
  font-size: 5rem;
  font-weight: 900;
  background: linear-gradient(135deg, #ff6b6b, #ffd93d, #6bcb77, #4d96ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 30px rgba(255, 107, 107, 0.5);
  margin-bottom: 10px;
  animation: glow 2s ease-in-out infinite alternate;
}

@keyframes glow {
  from {
    filter: drop-shadow(0 0 20px rgba(255, 107, 107, 0.5));
  }
  to {
    filter: drop-shadow(0 0 40px rgba(77, 150, 255, 0.8));
  }
}

.subtitle {
  font-size: 1.5rem;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 40px;
  letter-spacing: 5px;
}

.instructions {
  background: rgba(0, 0, 0, 0.3);
  padding: 30px;
  border-radius: 15px;
  margin-bottom: 40px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.instructions p {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 15px;
  font-size: 1.1rem;
}

.keys {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 15px;
}

.key {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 10px;
  font-size: 1.5rem;
  font-weight: bold;
  color: #fff;
  transition: all 0.3s;
}

.key:hover {
  transform: scale(1.1);
  border-color: #00ffff;
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.5);
}

.start-btn {
  padding: 20px 80px;
  font-size: 1.5rem;
  font-weight: bold;
  color: #fff;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  letter-spacing: 2px;
}

.start-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s;
}

.start-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 10px 40px rgba(102, 126, 234, 0.5);
}

.start-btn:hover::before {
  left: 100%;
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

.line {
  position: absolute;
  width: 25%;
  height: 100%;
  border-left: 1px solid rgba(255, 255, 255, 0.05);
  border-right: 1px solid rgba(255, 255, 255, 0.05);
}

.line-1 { left: 0; }
.line-2 { left: 25%; }
.line-3 { left: 50%; }
.line-4 { left: 75%; }

.line::before {
  content: '';
  position: absolute;
  width: 100%;
  height: 100px;
  background: linear-gradient(to bottom, transparent, rgba(0, 255, 255, 0.1), transparent);
  animation: slideDown 3s linear infinite;
}

.line-1::before { animation-delay: 0s; }
.line-2::before { animation-delay: 0.5s; }
.line-3::before { animation-delay: 1s; }
.line-4::before { animation-delay: 1.5s; }

@keyframes slideDown {
  from {
    transform: translateY(-100px);
  }
  to {
    transform: translateY(calc(100vh + 100px));
  }
}
</style>

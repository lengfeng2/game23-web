import { createRouter, createWebHistory } from 'vue-router'
import StartPage from '@/views/StartPage.vue'
import SongSelectPage from '@/views/SongSelectPage.vue'
import GamePage from '@/views/GamePage.vue'
import ResultPage from '@/views/ResultPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'start',
      component: StartPage
    },
    {
      path: '/song-select',
      name: 'song-select',
      component: SongSelectPage
    },
    {
      path: '/game',
      name: 'game',
      component: GamePage
    },
    {
      path: '/result',
      name: 'result',
      component: ResultPage
    }
  ]
})

export default router

<template>
  <div class="app-container">
    <header class="app-header">
      <div class="header-content">
        <h1>🏰 魔法学院养成游戏</h1>
        <div class="header-info">
          <span>第{{ gameStore.currentWeek }}周，第{{ gameStore.currentDay }}天</span>
          <span>学院分: {{ gameStore.housePoints }}</span>
        </div>
      </div>
    </header>

    <nav class="app-nav">
      <router-link to="/" class="nav-link">首页</router-link>
      <router-link to="/students" class="nav-link">学生管理</router-link>
      <router-link to="/calendar" class="nav-link">日程安排</router-link>
      <router-link to="/archive" class="nav-link">存档管理</router-link>
      <button class="btn btn-secondary" @click="toggleTheme">
        {{ isDark ? '☀️ 亮色' : '🌙 暗色' }}
      </button>
    </nav>

    <main class="app-main">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useGameStore } from './stores/game'

const gameStore = useGameStore()
const isDark = ref(false)

const toggleTheme = () => {
  isDark.value = !isDark.value
  document.documentElement.setAttribute('data-theme', isDark.value ? 'dark' : 'light')
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
}

onMounted(() => {
  const savedTheme = localStorage.getItem('theme') || 'light'
  isDark.value = savedTheme === 'dark'
  document.documentElement.setAttribute('data-theme', savedTheme)
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: var(--accent);
  color: white;
  padding: 1rem 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-info {
  display: flex;
  gap: 2rem;
  font-size: 0.9rem;
}

.app-nav {
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border);
  padding: 1rem 0;
}

.app-nav {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem 20px;
  display: flex;
  gap: 2rem;
  align-items: center;
  flex-wrap: wrap;
}

.nav-link {
  color: var(--text-primary);
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  transition: all 0.3s;
}

.nav-link:hover {
  background: var(--bg-primary);
}

.router-link-active {
  background: var(--accent);
  color: white;
}

.app-main {
  flex: 1;
  padding: 20px 0;
}
</style>

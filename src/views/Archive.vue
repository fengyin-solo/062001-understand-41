<template>
  <div class="archive">
    <div class="card">
      <h2>💾 存档管理</h2>
      <div class="archive-controls">
        <button class="btn btn-primary" @click="createManualArchive">
          💾 创建新存档
        </button>
        <button class="btn btn-secondary" @click="importArchive">
          📥 导入存档
        </button>
        <button class="btn btn-success" @click="exportAllArchives">
          📤 导出所有存档
        </button>
      </div>

      <div v-if="gameStore.archives.length === 0" class="no-archives">
        <p>暂无存档记录</p>
        <p>系统会自动每两周创建一个存档</p>
      </div>

      <div v-else class="archive-list">
        <div v-for="archive in gameStore.archives" :key="archive.id" class="archive-item">
          <div class="archive-info">
            <div class="archive-header">
              <h3>{{ archive.name }}</h3>
              <span class="archive-date">{{ formatDate(archive.time) }}</span>
            </div>
            <div class="archive-details">
              <span>第{{ archive.week }}周，星期{{ dayNames[archive.day - 1] }}</span>
              <span>学院分: {{ archive.data.housePoints }}</span>
              <span>学生: {{ archive.data.students.length }}人</span>
            </div>
          </div>
          <div class="archive-actions">
            <button class="btn btn-sm btn-primary" @click="loadArchive(archive.id)">
              加载存档
            </button>
            <button class="btn btn-sm btn-secondary" @click="renameArchive(archive.id)">
              重命名
            </button>
            <button class="btn btn-sm btn-danger" @click="deleteArchive(archive.id)">
              删除存档
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <h2>⏱️ 时间管理</h2>
      <div class="time-controls">
        <div class="time-info">
          <h3>当前时间点</h3>
          <p>第{{ gameStore.currentWeek }}周，星期{{ dayNames[gameStore.currentDay - 1] }}</p>
          <p>已进行{{ gameStore.currentWeek * 7 + gameStore.currentDay - 7 }}天</p>
        </div>
        
        <div class="time-actions">
          <button class="btn btn-warning" @click="timeTravel">
            ⏳ 时间回退
          </button>
          <button class="btn btn-danger" @click="resetGame">
            🔄 重新开始
          </button>
        </div>
      </div>

      <div class="time-travel" v-if="showTimeTravel">
        <h3>时间回退</h3>
        <div class="time-grid">
          <div v-for="week in getAvailableWeeks()" :key="week" class="week-item">
            <div class="week-number">第{{ week }}周</div>
            <button class="btn btn-sm btn-primary" @click="travelToWeek(week)">
              回退到第{{ week }}周
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <h2>📊 游戏统计</h2>
      <div class="game-stats">
        <div class="stat-grid">
          <div class="stat-card">
            <h3>总游戏天数</h3>
            <p class="stat-number">{{ totalDaysPlayed }}</p>
          </div>
          <div class="stat-card">
            <h3>总学院分</h3>
            <p class="stat-number">{{ gameStore.housePoints }}</p>
          </div>
          <div class="stat-card">
            <h3>存档总数</h3>
            <p class="stat-number">{{ gameStore.archives.length }}</p>
          </div>
          <div class="stat-card">
            <h3>事件总数</h3>
            <p class="stat-number">{{ totalEvents }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGameStore } from '../stores/game'

const gameStore = useGameStore()
const showTimeTravel = ref(false)
const renameDialog = ref({ show: false, archiveId: null, newName: '' })

const dayNames = ['一', '二', '三', '四', '五', '六', '日']

onMounted(() => {
  gameStore.loadFromLocalStorage()
})

const createManualArchive = () => {
  const name = prompt('请输入存档名称：', `手动存档 - 第${gameStore.currentWeek}周`)
  if (name) {
    gameStore.saveArchive(name)
    alert('存档创建成功！')
  }
}

const loadArchive = (archiveId) => {
  if (confirm('确定要加载这个存档吗？当前进度将会被覆盖。')) {
    if (gameStore.loadArchive(archiveId)) {
      alert('存档加载成功！')
    } else {
      alert('存档加载失败！')
    }
  }
}

const renameArchive = (archiveId) => {
  const archive = gameStore.archives.find(a => a.id === archiveId)
  if (archive) {
    const newName = prompt('请输入新的存档名称：', archive.name)
    if (newName && newName.trim()) {
      archive.name = newName.trim()
      gameStore.saveToLocalStorage()
    }
  }
}

const deleteArchive = (archiveId) => {
  if (confirm('确定要删除这个存档吗？此操作不可恢复。')) {
    gameStore.deleteArchive(archiveId)
    alert('存档已删除！')
  }
}

const importArchive = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result)
          if (data.data && data.name && data.id) {
            gameStore.archives.unshift(data)
            gameStore.saveToLocalStorage()
            alert('存档导入成功！')
          } else {
            alert('无效的存档文件！')
          }
        } catch (error) {
          alert('存档文件格式错误！')
        }
      }
      reader.readAsText(file)
    }
  }
  input.click()
}

const exportAllArchives = () => {
  const dataStr = JSON.stringify(gameStore.archives, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(dataBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = `magic-academy-archives-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

const timeTravel = () => {
  showTimeTravel.value = !showTimeTravel.value
}

const travelToWeek = (week) => {
  if (week >= gameStore.currentWeek) {
    alert('无法回退到未来时间！')
    return
  }
  
  if (confirm(`确定要回退到第${week}周吗？当前进度将会丢失。`)) {
    const archive = gameStore.archives.find(a => a.week === week)
    if (archive) {
      gameStore.loadArchive(archive.id)
    } else {
      alert('该周没有存档记录！')
    }
    showTimeTravel.value = false
  }
}

const resetGame = () => {
  if (confirm('确定要重新开始游戏吗？所有进度将会丢失！')) {
    if (confirm('这是最后的确认，确定要重置所有数据吗？')) {
      localStorage.removeItem('magicAcademySave')
      location.reload()
    }
  }
}

const getAvailableWeeks = () => {
  const weeks = new Set()
  gameStore.archives.forEach(archive => {
    weeks.add(archive.week)
  })
  return Array.from(weeks).sort((a, b) => b - a)
}

const totalDaysPlayed = computed(() => {
  return (gameStore.currentWeek - 1) * 7 + gameStore.currentDay
})

const totalEvents = computed(() => {
  return gameStore.students.reduce((total, student) => total + student.events.length, 0)
})

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.archive {
  max-width: 1200px;
  margin: 0 auto;
}

.archive-controls {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.no-archives {
  text-align: center;
  padding: 2rem;
  color: var(--text-secondary);
}

.archive-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.archive-item {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.archive-info {
  flex: 1;
}

.archive-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.archive-date {
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.archive-details {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.archive-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.btn-sm {
  padding: 0.4rem 0.8rem;
  font-size: 0.8rem;
}

.time-controls {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.time-info {
  background: var(--bg-secondary);
  padding: 1.5rem;
  border-radius: 8px;
}

.time-info h3 {
  margin-top: 0;
}

.time-actions {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  justify-content: center;
}

.time-travel {
  margin-top: 2rem;
  padding: 1rem;
  background: var(--bg-secondary);
  border-radius: 8px;
}

.time-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.week-item {
  background: var(--bg-primary);
  padding: 1rem;
  border-radius: 8px;
  text-align: center;
  border: 1px solid var(--border);
}

.week-number {
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.game-stats {
  margin-top: 2rem;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.stat-card {
  background: var(--bg-secondary);
  padding: 1.5rem;
  border-radius: 8px;
  text-align: center;
}

.stat-card h3 {
  margin-top: 0;
  font-size: 1.1rem;
}

.stat-number {
  font-size: 2rem;
  font-weight: bold;
  color: var(--accent);
  margin: 0.5rem 0;
}
</style>

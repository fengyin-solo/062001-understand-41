<template>
  <div class="dashboard">
    <div class="card">
      <h2>📊 学院概览</h2>
      <div class="grid grid-2">
        <div class="stat-card">
          <h3>当前周数</h3>
          <p class="stat-number">第{{ gameStore.currentWeek }}周</p>
        </div>
        <div class="stat-card">
          <h3>当前日期</h3>
          <p class="stat-number">星期{{ dayNames[gameStore.currentDay - 1] }}</p>
        </div>
        <div class="stat-card">
          <h3>学院积分</h3>
          <p class="stat-number {{ gameStore.housePoints < 80 ? 'text-danger' : gameStore.housePoints > 150 ? 'text-success' : '' }}">
            {{ gameStore.housePoints }}
          </p>
        </div>
        <div class="stat-card">
          <h3>学生数量</h3>
          <p class="stat-number">{{ gameStore.students.length }}</p>
        </div>
      </div>
    </div>

    <div v-if="gameStore.currentEvent" class="card event-card">
      <h3>✨ 事件通知</h3>
      <p>{{ gameStore.currentEvent.desc }}</p>
      <button class="btn btn-primary" @click="handleEvent">处理事件</button>
    </div>

    <div class="card">
      <h2>🎯 今日安排</h2>
      <div v-if="gameStore.isWeekend" class="weekend">
        <p>🎉 今天是周末，学生们可以自由活动！</p>
        <button class="btn btn-success" @click="gameStore.nextDay">结束周末</button>
      </div>
      <div v-else>
        <div class="grid">
          <div v-for="student in gameStore.students" :key="student.id" class="student-schedule">
            <h4>{{ student.name }}</h4>
            <div class="form-group">
              <label>第一节课</label>
              <select v-model="schedule[student.id]?.class1" class="form-control">
                <option value="spell">魔咒课</option>
                <option value="transform">变形课</option>
                <option value="herbology">草药课</option>
                <option value="defense">黑魔法防御课</option>
              </select>
            </div>
            <div class="form-group">
              <label>第二节课</label>
              <select v-model="schedule[student.id]?.class2" class="form-control">
                <option value="spell">魔咒课</option>
                <option value="transform">变形课</option>
                <option value="herbology">草药课</option>
                <option value="defense">黑魔法防御课</option>
              </select>
            </div>
            <div class="form-group">
              <label>课后活动</label>
              <select v-model="schedule[student.id]?.activity" class="form-control">
                <option value="rest">休息恢复体力</option>
                <option value="social">社交互动</option>
                <option value="practice">魔法练习</option>
              </select>
            </div>
          </div>
        </div>
        <button class="btn btn-primary btn-large" @click="confirmSchedule" :disabled="!isValid">
          确认今日安排
        </button>
      </div>
    </div>

    <div class="card">
      <h2>📋 最近动态</h2>
      <div class="events-list">
        <div v-for="event in recentEvents" :key="event.time" class="event-item">
          <small>{{ formatTime(event.time) }}</small>
          <p>{{ event.content }}</p>
        </div>
      </div>
    </div>
  </div>

  <Teleport to="body">
    <div v-if="showSemesterRank" class="semester-modal">
      <div class="modal-overlay" @click="showSemesterRank = false"></div>
      <div class="modal-content">
        <SemesterRank 
          :semester="currentSemester" 
          title="学期末排名"
          @on-semester-end="handleSemesterEnd"
        />
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGameStore } from '../stores/game'
import SemesterRank from '../components/SemesterRank.vue'

const gameStore = useGameStore()
const schedule = ref({})
const showSemesterRank = ref(false)
const currentSemester = ref(1)

const dayNames = ['一', '二', '三', '四', '五', '六', '日']

onMounted(() => {
  gameStore.students.forEach(student => {
    schedule.value[student.id] = {
      class1: 'spell',
      class2: 'transform',
      activity: 'rest'
    }
  })
  
  // 检查是否到达学期末（假设12周为一个学期）
  if (gameStore.currentWeek >= 12) {
    showSemesterRank.value = true
  }
})

const isValid = computed(() => {
  return Object.values(schedule.value).every(plan => plan.class1 && plan.class2 && plan.activity)
})

const confirmSchedule = () => {
  Object.entries(schedule.value).forEach(([studentId, plan]) => {
    gameStore.arrangeClass(parseInt(studentId), plan.class1, plan.class2)
    gameStore.freeActivity(parseInt(studentId), plan.activity)
  })
  gameStore.nextDay()
}

const handleEvent = () => {
  const reward = Math.floor(Math.random() * 50) + 20
  gameStore.housePoints += reward
  gameStore.students.forEach(student => {
    student.confidence = Math.min(100, student.confidence + 5)
  })
  gameStore.currentEvent = null
}

const recentEvents = computed(() => {
  const allEvents = []
  gameStore.students.forEach(student => {
    allEvents.push(...student.events.map(event => ({
      ...event,
      student: student.name
    })))
  })
  return allEvents.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 5)
})

const formatTime = (timeStr) => {
  const date = new Date(timeStr)
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const handleSemesterEnd = () => {
  showSemesterRank.value = false
  currentSemester.value++
  alert(`成功进入第${currentSemester.value}学期！`)
}
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.stat-card {
  text-align: center;
  padding: 1rem;
  background: var(--bg-primary);
  border-radius: 8px;
}

.stat-number {
  font-size: 2rem;
  font-weight: bold;
  color: var(--accent);
  margin: 0.5rem 0;
}

.event-card {
  background: linear-gradient(135deg, var(--accent), #8e44ad);
  color: white;
}

.event-card button {
  background: white;
  color: var(--accent);
}

.event-card button:hover {
  background: #f8f9fa;
}

.student-schedule {
  background: var(--bg-primary);
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid var(--border);
}

.student-schedule h4 {
  margin-top: 0;
  color: var(--accent);
}

.btn-large {
  padding: 12px 30px;
  font-size: 1.1rem;
  margin-top: 1rem;
}

.events-list {
  max-height: 300px;
  overflow-y: auto;
}

.event-item {
  padding: 1rem;
  border-bottom: 1px solid var(--border);
}

.event-item:last-child {
  border-bottom: none;
}

.event-item small {
  color: var(--text-secondary);
  font-size: 0.8rem;
}

.event-item p {
  margin: 0.5rem 0 0;
}

.weekend {
  text-align: center;
  padding: 2rem;
  background: linear-gradient(135deg, var(--warning), #f39c12);
  border-radius: 8px;
  color: var(--text-primary);
}

.semester-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
}

.modal-content {
  position: relative;
  z-index: 1001;
  max-height: 90vh;
  overflow-y: auto;
  width: 100%;
  max-width: 900px;
}
</style>

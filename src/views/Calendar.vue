<template>
  <div class="calendar">
    <div class="card">
      <h2>📅 日程安排</h2>
      <div class="calendar-controls">
        <button class="btn btn-secondary" @click="previousWeek" :disabled="gameStore.currentWeek <= 1">
          ← 上一周
        </button>
        <span class="current-week">第{{ currentViewWeek }}周</span>
        <button class="btn btn-secondary" @click="nextWeek" :disabled="currentViewWeek >= gameStore.currentWeek">
          下一周 →
        </button>
      </div>

      <div class="calendar-grid">
        <div v-for="day in 7" :key="day" class="day-column">
          <div class="day-header">
            <h4>星期{{ dayNames[day - 1] }}</h4>
            <span v-if="day === 6 || day === 7" class="weekend-tag">周末</span>
          </div>
          <div class="day-content">
            <div v-if="currentViewWeek < gameStore.currentWeek || (currentViewWeek === gameStore.currentWeek && day <= gameStore.currentDay)">
              <div v-for="student in gameStore.students" :key="student.id" class="student-schedule">
                <div class="student-name">{{ student.name }}</div>
                <div class="schedule-actions">
                  <div v-for="event in getDailyEvents(student, day)" :key="event.time" class="event-badge">
                    {{ getEventIcon(event.type) }}{{ getEventShortText(event) }}
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="future-day">
              <p>未安排</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <h2>📋 周总结</h2>
      <div class="week-summary">
        <div class="summary-item">
          <label>学院分变化</label>
          <span>{{ weekStats.housePointsChange > 0 ? '+' : '' }}{{ weekStats.housePointsChange }}</span>
        </div>
        <div class="summary-item">
          <label>平均成绩提升</label>
          <span>{{ weekStats.avgScoreImprovement.toFixed(1) }}</span>
        </div>
        <div class="summary-item">
          <label>事件数量</label>
          <span>{{ weekStats.eventCount }}</span>
        </div>
        <div class="summary-item">
          <label>关系变化</label>
          <span>{{ weekStats.relationshipChanges }}</span>
        </div>
      </div>
    </div>

    <div class="card">
      <h2>🎯 教学计划</h2>
      <div class="teaching-plan">
        <div class="form-group">
          <label>下周重点学科</label>
          <select v-model="plan.focusSubject" class="form-control">
            <option value="spell">魔咒课</option>
            <option value="transform">变形课</option>
            <option value="herbology">草药课</option>
            <option value="defense">黑魔法防御课</option>
          </select>
        </div>
        <div class="form-group">
          <label>特殊活动</label>
          <select v-model="plan.specialEvent" class="form-control">
            <option value="none">无</option>
            <option value="competition">魔法竞赛</option>
            <option value="trip">校外考察</option>
            <option value="training">集中训练</option>
          </select>
        </div>
        <button class="btn btn-primary" @click="savePlan">保存教学计划</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGameStore } from '../stores/game'

const gameStore = useGameStore()
const currentViewWeek = ref(gameStore.currentWeek)
const plan = ref({
  focusSubject: 'spell',
  specialEvent: 'none'
})

const dayNames = ['一', '二', '三', '四', '五', '六', '日']

const previousWeek = () => {
  if (currentViewWeek.value > 1) {
    currentViewWeek.value--
  }
}

const nextWeek = () => {
  if (currentViewWeek.value < gameStore.currentWeek) {
    currentViewWeek.value++
  }
}

const getDailyEvents = (student, day) => {
  return student.events.filter(event => event.week === currentViewWeek.value && event.day === day)
}

const getEventIcon = (type) => {
  const icons = {
    class: '📚',
    activity: '🎮',
    exam: '📝',
    relationship: '🤝',
    event: '✨'
  }
  return icons[type] || '📄'
}

const getEventShortText = (event) => {
  if (event.type === 'class') {
    const match = event.content.match(/上了(.*?)和(.*?)，/) || []
    return match[1] ? match[1].substring(0, 2) : '上课'
  } else if (event.type === 'activity') {
    if (event.content.includes('休息')) return '休息'
    if (event.content.includes('社交')) return '社交'
    if (event.content.includes('练习')) return '练习'
  } else if (event.type === 'exam') {
    return '考试'
  } else if (event.type === 'relationship') {
    return '关系'
  }
  return '活动'
}

const weekStats = computed(() => {
  let housePointsChange = 0
  let totalScoreImprovement = 0
  let eventCount = 0
  let relationshipChanges = 0

  gameStore.students.forEach(student => {
    const weekEvents = student.events.filter(e => e.week === currentViewWeek.value)
    eventCount += weekEvents.length

    weekEvents.forEach(event => {
      if (event.type === 'exam') {
        if (event.content.includes('获得学院分+20')) {
          housePointsChange += 20
        } else if (event.content.includes('学院分-10')) {
          housePointsChange -= 10
        }
      } else if (event.type === 'relationship') {
        relationshipChanges++
      }
    })
  })

  return {
    housePointsChange,
    avgScoreImprovement: totalScoreImprovement / gameStore.students.length,
    eventCount,
    relationshipChanges
  }
})

const savePlan = () => {
  alert('教学计划已保存！下周将重点加强' + plan.value.focusSubject)
}

onMounted(() => {
  const savedPlan = localStorage.getItem('teachingPlan')
  if (savedPlan) {
    plan.value = JSON.parse(savedPlan)
  }
})
</script>

<style scoped>
.calendar {
  max-width: 1200px;
  margin: 0 auto;
}

.calendar-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.current-week {
  font-size: 1.2rem;
  font-weight: bold;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1rem;
}

.day-column {
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-secondary);
}

.day-header {
  background: var(--accent);
  color: white;
  padding: 0.5rem;
  border-radius: 7px 7px 0 0;
  text-align: center;
  position: relative;
}

.weekend-tag {
  position: absolute;
  top: 2px;
  right: 5px;
  font-size: 0.7rem;
  background: rgba(255, 255, 255, 0.3);
  padding: 0.1rem 0.3rem;
  border-radius: 4px;
}

.day-content {
  min-height: 200px;
  padding: 0.5rem;
}

.student-schedule {
  margin-bottom: 0.5rem;
  padding: 0.5rem;
  background: var(--bg-primary);
  border-radius: 4px;
}

.student-name {
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.event-badge {
  font-size: 0.8rem;
  padding: 0.1rem 0.3rem;
  margin: 0.1rem;
  background: var(--accent);
  color: white;
  border-radius: 3px;
  display: inline-block;
}

.future-day {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: var(--text-secondary);
}

.week-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: var(--bg-primary);
  border-radius: 4px;
}

.summary-item span {
  font-weight: bold;
  font-size: 1.2rem;
}

.teaching-plan {
  max-width: 600px;
  margin: 0 auto;
}
</style>

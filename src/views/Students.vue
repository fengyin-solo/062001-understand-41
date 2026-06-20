<template>
  <div class="students">
    <div class="card">
      <h2>🎓 学生管理</h2>
      <div class="grid">
        <div v-for="student in gameStore.students" :key="student.id" class="student-card">
          <div class="student-header">
            <h3>{{ student.name }}</h3>
            <span class="personality-tag">{{ student.personality }}</span>
          </div>
          
          <div class="student-stats">
            <div class="stat-item">
              <label>魔力值</label>
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: student.magic + '%', background: getColor(student.magic) }"></div>
              </div>
              <span>{{ student.magic }}</span>
            </div>
            
            <div class="stat-item">
              <label>体力值</label>
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: student.stamina + '%', background: getColor(student.stamina) }"></div>
              </div>
              <span>{{ student.stamina }}</span>
            </div>
            
            <div class="stat-item">
              <label>自信心</label>
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: student.confidence + '%', background: getColor(student.confidence) }"></div>
              </div>
              <span>{{ student.confidence }}</span>
            </div>
          </div>

          <div class="subjects">
            <h4>📚 学科成绩</h4>
            <div class="subject-item">
              <span>魔咒</span>
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: student.subjects.spell + '%', background: getColor(student.subjects.spell) }"></div>
              </div>
              <span>{{ student.subjects.spell }}</span>
            </div>
            <div class="subject-item">
              <span>变形</span>
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: student.subjects.transform + '%', background: getColor(student.subjects.transform) }"></div>
              </div>
              <span>{{ student.subjects.transform }}</span>
            </div>
            <div class="subject-item">
              <span>草药</span>
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: student.subjects.herbology + '%', background: getColor(student.subjects.herbology) }"></div>
              </div>
              <span>{{ student.subjects.herbology }}</span>
            </div>
            <div class="subject-item">
              <span>黑魔法防御</span>
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: student.subjects.defense + '%', background: getColor(student.subjects.defense) }"></div>
              </div>
              <span>{{ student.subjects.defense }}</span>
            </div>
          </div>

          <div class="relationships">
            <h4>🤝 人际关系</h4>
            <div v-for="relation in getRelationships(student)" :key="relation.id" class="relation-item">
              <span>{{ relation.name }}</span>
              <span class="relation-tag" :class="relation.type">
                {{ relation.text }}
              </span>
              <span class="favorability">好感度: {{ relation.favorability }}</span>
            </div>
          </div>

          <div class="actions">
            <button class="btn btn-sm btn-success" @click="boostConfidence(student.id)">
              鼓励 +信心
            </button>
            <button class="btn btn-sm btn-warning" @click="restoreStamina(student.id)">
              恢复体力
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <h2>📜 学生记录</h2>
      <div class="student-events">
        <div v-for="student in gameStore.students" :key="student.id" class="student-event-list">
          <h3>{{ student.name }}的记录</h3>
          <div v-if="student.events.length === 0" class="no-events">
            暂无记录
          </div>
          <div v-else>
            <div v-for="event in student.events.slice(-5).reverse()" :key="event.time" class="event-item">
              <small>第{{ event.week }}周，星期{{ dayNames[event.day - 1] }}</small>
              <p>{{ event.content }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useGameStore } from '../stores/game'

const gameStore = useGameStore()

const dayNames = ['一', '二', '三', '四', '五', '六', '日']

const getColor = (value) => {
  if (value >= 80) return 'var(--success)'
  if (value >= 60) return 'var(--warning)'
  return 'var(--danger)'
}

const getRelationships = (student) => {
  return gameStore.students
    .filter(s => s.id !== student.id)
    .map(s => {
      const relationType = student.relationships[s.id] || 'neutral'
      const relationMap = {
        friend: { text: '好友', class: 'friend' },
        enemy: { text: '敌对', class: 'enemy' },
        competitor: { text: '竞争', class: 'competitor' },
        neutral: { text: '普通', class: 'neutral' }
      }
      const relation = relationMap[relationType] || relationMap.neutral
      return {
        id: s.id,
        name: s.name,
        type: relation.class,
        text: relation.text,
        favorability: student.favorability[s.id] || 50
      }
    })
}

const boostConfidence = (studentId) => {
  const student = gameStore.getStudentById(studentId)
  if (student) {
    student.confidence = Math.min(100, student.confidence + 15)
    student.events.push({
      type: 'action',
      day: gameStore.currentDay,
      week: gameStore.currentWeek,
      content: '受到老师鼓励，自信心提升了',
      time: new Date().toISOString()
    })
  }
}

const restoreStamina = (studentId) => {
  const student = gameStore.getStudentById(studentId)
  if (student) {
    student.stamina = Math.min(100, student.stamina + 25)
    student.events.push({
      type: 'action',
      day: gameStore.currentDay,
      week: gameStore.currentWeek,
      content: '得到了特殊恢复药剂，体力恢复了',
      time: new Date().toISOString()
    })
  }
}
</script>

<style scoped>
.students {
  max-width: 1200px;
  margin: 0 auto;
}

.student-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 1.5rem;
}

.student-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.personality-tag {
  background: var(--accent);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.8rem;
}

.student-stats {
  margin-bottom: 1.5rem;
}

.stat-item {
  margin-bottom: 0.75rem;
}

.stat-item label {
  display: block;
  font-size: 0.9rem;
  margin-bottom: 0.25rem;
}

.stat-item span {
  float: right;
  font-weight: 500;
}

.subjects h4, .relationships h4 {
  margin: 1rem 0 0.5rem;
  font-size: 1.1rem;
}

.subject-item, .relation-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.relation-tag {
  padding: 0.1rem 0.5rem;
  border-radius: 8px;
  font-size: 0.7rem;
  color: white;
}

.relation-tag.friend {
  background: var(--success);
}

.relation-tag.enemy {
  background: var(--danger);
}

.relation-tag.competitor {
  background: var(--warning);
  color: var(--text-primary);
}

.relation-tag.neutral {
  background: var(--text-secondary);
}

.favorability {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.actions {
  margin-top: 1rem;
  display: flex;
  gap: 0.5rem;
}

.btn-sm {
  padding: 0.4rem 0.8rem;
  font-size: 0.8rem;
}

.student-events {
  max-height: 600px;
  overflow-y: auto;
}

.student-event-list {
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid var(--border);
}

.student-event-list:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.no-events {
  color: var(--text-secondary);
  font-style: italic;
  padding: 1rem;
  text-align: center;
}
</style>

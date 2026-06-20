<template>
  <div class="semester-rank">
    <div class="card">
      <h2>🏆 {{ title }}</h2>
      
      <div class="rank-header">
        <div class="rank-info">
          <span>第{{ semester }}学期</span>
          <span>第{{ gameStore.currentWeek }}周</span>
        </div>
        <div class="total-score">
          <span>学院总分: {{ totalHousePoints }}</span>
        </div>
      </div>

      <div class="rank-list">
        <div v-for="(student, index) in rankedStudents" :key="student.id" class="rank-item" :class="getRankClass(index)">
          <div class="rank-number">
            {{ index + 1 }}
            <span v-if="index < 3" class="medal">{{ medals[index] }}</span>
          </div>
          <div class="student-info">
            <div class="student-name">{{ student.name }}</div>
            <div class="student-personality">{{ student.personality }}</div>
          </div>
          <div class="student-stats">
            <div class="stat-item">
              <label>总分</label>
              <span>{{ student.totalScore }}</span>
            </div>
            <div class="stat-item">
              <label>平均成绩</label>
              <span>{{ student.avgScore.toFixed(1) }}</span>
            </div>
            <div class="stat-item">
              <label>自信心</label>
              <span>{{ student.confidence }}</span>
            </div>
          </div>
          <div class="rank-actions">
            <span v-if="student.isInDanger" class="danger-tag">⚠️ 面临劝退</span>
            <button v-if="student.isInDanger" class="btn btn-sm btn-success" @click="saveStudent(student.id)">
              挽救学生
            </button>
          </div>
        </div>
      </div>

      <div class="semester-result">
        <h3>学期总结</h3>
        <p>{{ getSemesterResult() }}</p>
        <div class="result-actions">
          <button class="btn btn-primary" @click="confirmResult">
            确认结果，进入下学期
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useGameStore } from '../stores/game'

const gameStore = useGameStore()
const props = defineProps({
  semester: {
    type: Number,
    required: true
  },
  title: {
    type: String,
    default: '学期末排名'
  }
})

const medals = ['🥇', '🥈', '🥉']

const rankedStudents = computed(() => {
  return gameStore.students.map(student => {
    const avgScore = (
      student.subjects.spell +
      student.subjects.transform +
      student.subjects.herbology +
      student.subjects.defense
    ) / 4
    
    const relationshipBonus = Object.values(student.relationships).some(r => r === 'friend') ? 10 : 0
    const confidenceBonus = student.confidence > 80 ? 15 : student.confidence < 50 ? -15 : 0
    
    const totalScore = Math.floor(avgScore + relationshipBonus + confidenceBonus)
    
    return {
      ...student,
      avgScore,
      totalScore,
      isInDanger: totalScore < 50 && student.confidence < 40
    }
  }).sort((a, b) => b.totalScore - a.totalScore)
})

const totalHousePoints = computed(() => {
  return gameStore.housePoints
})

const getRankClass = (index) => {
  if (index === 0) return 'first-place'
  if (index === 1) return 'second-place'
  if (index === 2) return 'third-place'
  return ''
}

const getSemesterResult = () => {
  const topStudent = rankedStudents.value[0]
  const dangerCount = rankedStudents.value.filter(s => s.isInDanger).length
  
  let result = ''
  
  if (totalHousePoints.value > 200) {
    result += `本学期学院表现优秀，总分达到${totalHousePoints.value}分！\n`
  } else if (totalHousePoints.value < 80) {
    result += `本学期学院表现不佳，总分只有${totalHousePoints.value}分。\n`
  }
  
  result += `${topStudent.name}同学以${topStudent.totalScore}分获得第一名！\n`
  
  if (dangerCount > 0) {
    result += `有${dangerCount}名学生面临劝退风险，请及时采取措施！`
  } else {
    result += '所有学生都顺利通过本学期！'
  }
  
  return result
}

const saveStudent = (studentId) => {
  const student = gameStore.getStudentById(studentId)
  if (!student) return

  if (gameStore.housePoints >= 50) {
    gameStore.housePoints -= 50
    student.confidence = Math.min(100, student.confidence + 30)
    student.stamina = 100
    student.events.push({
      type: 'save',
      day: gameStore.currentDay,
      week: gameStore.currentWeek,
      content: '被老师成功挽救，自信心大幅提升！',
      time: new Date().toISOString()
    })
    alert(`花费50学院分成功挽救${student.name}！`)
  } else {
    alert('学院分不足，无法挽救学生！')
  }
}

const confirmResult = () => {
  if (confirm('确定要结束本学期并进入下学期吗？')) {
    gameStore.currentWeek = 1
    gameStore.currentDay = 1
    
    gameStore.students.forEach(student => {
      Object.keys(student.subjects).forEach(subject => {
        student.subjects[subject] = Math.min(100, Math.max(50, student.subjects[subject] - 5))
      })
      student.stamina = 100
      student.confidence = Math.min(100, student.confidence + 5)
    })
    
    gameStore.saveArchive(`第${props.semester}学期结束存档`)
    
    const emit = defineEmits(['onSemesterEnd'])
    emit('onSemesterEnd')
  }
}
</script>

<style scoped>
.semester-rank {
  max-width: 800px;
  margin: 0 auto;
}

.rank-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: var(--bg-secondary);
  border-radius: 8px;
}

.rank-info {
  display: flex;
  gap: 2rem;
}

.total-score {
  font-size: 1.2rem;
  font-weight: bold;
  color: var(--accent);
}

.rank-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.rank-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  background: var(--bg-secondary);
  border-radius: 8px;
  position: relative;
}

.rank-item.first-place {
  border: 2px solid #ffd700;
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.1), var(--bg-secondary));
}

.rank-item.second-place {
  border: 2px solid #c0c0c0;
  background: linear-gradient(135deg, rgba(192, 192, 192, 0.1), var(--bg-secondary));
}

.rank-item.third-place {
  border: 2px solid #cd7f32;
  background: linear-gradient(135deg, rgba(205, 127, 50, 0.1), var(--bg-secondary));
}

.rank-number {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
  background: var(--accent);
  color: white;
  border-radius: 50%;
  margin-right: 1rem;
  position: relative;
}

.medal {
  position: absolute;
  bottom: -10px;
  right: -10px;
  font-size: 1.2rem;
}

.student-info {
  flex: 1;
}

.student-name {
  font-size: 1.2rem;
  font-weight: bold;
}

.student-personality {
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.student-stats {
  display: flex;
  gap: 2rem;
  margin: 0 2rem;
}

.stat-item {
  text-align: center;
}

.stat-item label {
  display: block;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.stat-item span {
  font-weight: bold;
}

.rank-actions {
  text-align: right;
}

.danger-tag {
  color: var(--danger);
  font-weight: bold;
  display: block;
  margin-bottom: 0.5rem;
}

.semester-result {
  margin-top: 2rem;
  padding: 1.5rem;
  background: var(--bg-secondary);
  border-radius: 8px;
}

.semester-result h3 {
  margin-top: 0;
}

.semester-result p {
  white-space: pre-line;
  line-height: 1.8;
}

.result-actions {
  text-align: center;
  margin-top: 1rem;
}
</style>

import { defineStore } from 'pinia'

export const useGameStore = defineStore('game', {
  state: () => ({
    currentWeek: 1,
    currentDay: 1,
    housePoints: 100,
    students: [
      {
        id: 1,
        name: '哈利·波特',
        personality: '勇敢',
        magic: 75,
        stamina: 60,
        confidence: 80,
        favorability: {
          2: 70,
          3: 60
        },
        subjects: {
          spell: 80,
          transform: 65,
          herbology: 50,
          defense: 90
        },
        relationships: {
          2: 'friend',
          3: 'neutral'
        },
        status: 'normal',
        events: []
      },
      {
        id: 2,
        name: '赫敏·格兰杰',
        personality: '聪明',
        magic: 65,
        stamina: 70,
        confidence: 85,
        favorability: {
          1: 80,
          3: 65
        },
        subjects: {
          spell: 75,
          transform: 90,
          herbology: 85,
          defense: 70
        },
        relationships: {
          1: 'friend',
          3: 'competitor'
        },
        status: 'normal',
        events: []
      },
      {
        id: 3,
        name: '德拉科·马尔福',
        personality: '骄傲',
        magic: 70,
        stamina: 65,
        confidence: 75,
        favorability: {
          1: 40,
          2: 50
        },
        subjects: {
          spell: 70,
          transform: 75,
          herbology: 40,
          defense: 65
        },
        relationships: {
          1: 'enemy',
          2: 'competitor'
        },
        status: 'normal',
        events: []
      }
    ],
    schedule: {},
    archives: [],
    currentEvent: null
  }),

  getters: {
    getStudentById: (state) => (id) => {
      return state.students.find(student => student.id === id)
    },
    getWeeklySchedule: (state) => (week) => {
      return state.schedule[week] || {}
    },
    isWeekend: (state) => {
      return state.currentDay > 5
    }
  },

  actions: {
    nextDay() {
      if (this.currentDay < 7) {
        this.currentDay++
      } else {
        this.currentDay = 1
        this.currentWeek++
        this.weeklyExam()
      }
      this.dailyEvent()
      this.saveAutoArchive()
    },

    arrangeClass(studentId, subject1, subject2) {
      const student = this.getStudentById(studentId)
      if (!student) return

      const subjectMap = {
        spell: '魔咒课',
        transform: '变形课',
        herbology: '草药课',
        defense: '黑魔法防御课'
      }

      const gain1 = Math.floor(Math.random() * 10) + 5
      const gain2 = Math.floor(Math.random() * 10) + 5

      student.subjects[subject1] = Math.min(100, student.subjects[subject1] + gain1)
      student.subjects[subject2] = Math.min(100, student.subjects[subject2] + gain2)
      student.stamina = Math.max(0, student.stamina - 10)

      student.events.push({
        type: 'class',
        day: this.currentDay,
        week: this.currentWeek,
        content: `上了${subjectMap[subject1]}和${subjectMap[subject2]}，分别获得${gain1}和${gain2}点经验`,
        time: new Date().toISOString()
      })
    },

    freeActivity(studentId, activity) {
      const student = this.getStudentById(studentId)
      if (!student) return

      const activityMap = {
        rest: () => {
          student.stamina = Math.min(100, student.stamina + 20)
          student.confidence = Math.min(100, student.confidence + 5)
          return '好好休息了一下，体力恢复了'
        },
        social: () => {
          const targetId = this.students.find(s => s.id !== studentId).id
          const favorGain = Math.floor(Math.random() * 15) + 5
          student.favorability[targetId] = Math.min(100, (student.favorability[targetId] || 50) + favorGain)
          
          if (Math.random() < 0.3) {
            this.triggerRelationshipEvent(studentId, targetId)
          }
          
          return '和同学进行了愉快的交流，好感度增加了'
        },
        practice: () => {
          const subject = Object.keys(student.subjects)[Math.floor(Math.random() * 4)]
          const gain = Math.floor(Math.random() * 8) + 3
          student.subjects[subject] = Math.min(100, student.subjects[subject] + gain)
          student.stamina = Math.max(0, student.stamina - 5)
          return `练习了${subject}，技能提升了${gain}点`
        }
      }

      const result = activityMap[activity]()
      student.events.push({
        type: 'activity',
        day: this.currentDay,
        week: this.currentWeek,
        content: result,
        time: new Date().toISOString()
      })
    },

    triggerRelationshipEvent(studentId, targetId) {
      const student = this.getStudentById(studentId)
      const target = this.getStudentById(targetId)
      
      if (student.favorability[targetId] > 80 && Math.random() < 0.5) {
        student.relationships[targetId] = 'friend'
        target.relationships[studentId] = 'friend'
        student.events.push({
          type: 'relationship',
          content: `和${target.name}成为了好朋友！`,
          time: new Date().toISOString()
        })
      } else if (Math.random() < 0.2) {
        student.relationships[targetId] = 'enemy'
        target.relationships[studentId] = 'enemy'
        student.events.push({
          type: 'relationship',
          content: `和${target.name}产生了矛盾！`,
          time: new Date().toISOString()
        })
      }
    },

    weeklyExam() {
      this.students.forEach(student => {
        const subjects = ['spell', 'transform', 'herbology', 'defense']
        const examSubject = subjects[Math.floor(Math.random() * subjects.length)]
        const baseScore = student.subjects[examSubject]
        const randomFactor = Math.random() * 20 - 10
        const statusFactor = student.status === 'tired' ? -10 : 0
        const finalScore = Math.max(0, Math.min(100, baseScore + randomFactor + statusFactor))

        if (finalScore > 80) {
          this.housePoints += 20
          student.confidence = Math.min(100, student.confidence + 10)
          student.events.push({
            type: 'exam',
            content: `${examSubject}考试得了${finalScore}分，获得学院分+20`,
            time: new Date().toISOString()
          })
        } else if (finalScore < 60) {
          this.housePoints = Math.max(0, this.housePoints - 10)
          student.confidence = Math.max(0, student.confidence - 15)
          student.events.push({
            type: 'exam',
            content: `${examSubject}考试不及格，学院分-10，自信心下降`,
            time: new Date().toISOString()
          })
        }
      })
    },

    dailyEvent() {
      if (Math.random() < 0.3) {
        const eventTypes = [
          { type: 'magic_creature', desc: '魔法生物入侵学院！需要学生们合力对抗' },
          { type: 'treasure', desc: '有人在城堡里发现了神秘的魔法物品' },
          { type: 'competition', desc: '学院之间举办了魔法竞赛' }
        ]
        const event = eventTypes[Math.floor(Math.random() * eventTypes.length)]
        this.currentEvent = event
      }
    },

    saveArchive(name = null) {
      const archive = {
        id: Date.now(),
        name: name || `第${this.currentWeek}周存档`,
        week: this.currentWeek,
        day: this.currentDay,
        data: JSON.parse(JSON.stringify({
          currentWeek: this.currentWeek,
          currentDay: this.currentDay,
          housePoints: this.housePoints,
          students: this.students,
          schedule: this.schedule,
          currentEvent: this.currentEvent
        })),
        time: new Date().toISOString()
      }
      this.archives.unshift(archive)
      this.saveToLocalStorage()
      return archive
    },

    loadArchive(archiveId) {
      const archive = this.archives.find(a => a.id === archiveId)
      if (!archive) return false

      Object.assign(this, archive.data)
      this.saveToLocalStorage()
      return true
    },

    deleteArchive(archiveId) {
      this.archives = this.archives.filter(a => a.id !== archiveId)
      this.saveToLocalStorage()
    },

    saveAutoArchive() {
      if (this.currentDay === 1 && this.currentWeek % 2 === 0) {
        this.saveArchive(`自动存档 - 第${this.currentWeek}周`)
      }
    },

    saveToLocalStorage() {
      localStorage.setItem('magicAcademySave', JSON.stringify({
        currentWeek: this.currentWeek,
        currentDay: this.currentDay,
        housePoints: this.housePoints,
        students: this.students,
        schedule: this.schedule,
        archives: this.archives,
        currentEvent: this.currentEvent
      }))
    },

    loadFromLocalStorage() {
      const saved = localStorage.getItem('magicAcademySave')
      if (saved) {
        const data = JSON.parse(saved)
        Object.assign(this, data)
      }
    }
  }
})

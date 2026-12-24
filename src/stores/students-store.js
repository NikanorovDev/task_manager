import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'
import { PASS_GRADE } from '../constants'

const STORAGE_KEY = 'students'

const INITIAL_STUDENTS = [
  { id: 1, name: 'Алиев Рустам', grade: 80, group: 'ИВТ-101', addedAt: '2026-09-01', onLeave: false, leaveEndDate: null },
  { id: 2, name: 'Сидорова Мария', grade: 90, group: 'ПИ-201', addedAt: '2026-09-02', onLeave: false, leaveEndDate: null },
  { id: 3, name: 'Омаров Тимур', grade: 55, group: 'ИВТ-102', addedAt: '2026-09-03', onLeave: true, leaveEndDate: '2027-06-30' },
  { id: 4, name: 'Иванова Ольга', grade: 72, group: 'АС-301', addedAt: '2026-09-05', onLeave: false, leaveEndDate: null },
  { id: 5, name: 'Петров Алексей', grade: 45, group: 'ПИ-202', addedAt: '2026-09-07', onLeave: false, leaveEndDate: null },
  { id: 6, name: 'Кузнецова Анна', grade: 95, group: 'ИВТ-101', addedAt: '2026-09-10', onLeave: false, leaveEndDate: null }
]

function loadFromStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved !== null) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.warn('Не удалось прочитать students из localStorage', e)
  }
  return INITIAL_STUDENTS
}

export const useStudentsStore = defineStore('students', () => {
  const students = ref(loadFromStorage())


  watch(
    students,
    (value) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    },
    { deep: true }
  )


  const studentsCount = computed(() => students.value.length)

  const averageGrade = computed(() => {
    if (students.value.length === 0) return 0
    const sum = students.value.reduce((acc, s) => acc + s.grade, 0)
    return Math.round(sum / students.value.length)
  })


  const failedCount = computed(() => {
    return students.value.filter(s => s.grade < PASS_GRADE).length
  })


  const bestStudent = computed(() => {
    if (students.value.length === 0) return null
    return students.value.reduce((best, s) => (s.grade > best.grade ? s : best))
  })

  const groupStats = computed(() => {
    const stats = {}
    students.value.forEach(s => {
      if (!stats[s.group]) stats[s.group] = { total: 0, passed: 0 }
      stats[s.group].total++
      if (s.grade >= PASS_GRADE) stats[s.group].passed++
    })
    return stats
  })

  const getStudentById = (id) => {
    return students.value.find(s => s.id === Number(id)) || null
  }


  function addStudent({ name, grade, group, onLeave = false, leaveEndDate = null }) {
    const nextId = students.value.reduce((m, s) => Math.max(m, s.id), 0) + 1
    const today = new Date().toISOString().split('T')[0]
    students.value.push({
      id: nextId,
      name,
      grade: Number(grade),
      group,
      onLeave,
      leaveEndDate,
      addedAt: today
    })
  }

  function updateStudent(id, { name, grade, group, onLeave = false, leaveEndDate = null }) {
    const idx = students.value.findIndex(s => s.id === id)
    if (idx !== -1) {
      students.value[idx] = {
        ...students.value[idx],
        name,
        grade: Number(grade),
        group,
        onLeave,
        leaveEndDate
      }
    }
  }

  function deleteStudent(id) {
    students.value = students.value.filter(s => s.id !== id)
  }

  function deleteStudents(ids) {
    students.value = students.value.filter(s => !ids.includes(s.id))
  }


  function boostGrade(id) {
    const student = students.value.find(s => s.id === id)
    if (!student) return false
    if (student.grade >= 100) return false
    student.grade = Math.min(100, student.grade + 5)
    return true
  }

  return {
    students,
    studentsCount,
    averageGrade,
    failedCount,
    bestStudent,
    groupStats,
    getStudentById,
    addStudent,
    updateStudent,
    deleteStudent,
    deleteStudents,
    boostGrade
  }
})
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { studentsApi } from '../services/studentsApi'
import { PASS_GRADE } from '../constants'

export const useStudentsStore = defineStore('students', () => {

  const students = ref([])
  const loading = ref(false)
  const error = ref(null)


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




  async function fetchStudents() {
    loading.value = true
    error.value = null
    try {
      const { data } = await studentsApi.getAll()
      students.value = data
    } catch (e) {
      error.value = e.message || 'Не удалось загрузить студентов'
      throw e
    } finally {
      loading.value = false
    }
  }


  async function fetchStudentById(id) {
    loading.value = true
    error.value = null
    try {
      const { data } = await studentsApi.getById(id)
      return data
    } catch (e) {
      error.value = e.message || 'Не удалось загрузить студента'
      throw e
    } finally {
      loading.value = false
    }
  }


  async function addStudent({ name, grade, group }) {
    const today = new Date().toISOString().split('T')[0]
    const { data } = await studentsApi.create({
      name,
      grade: Number(grade),
      group,
      addedAt: today
    })
    students.value.push(data)
    return data
  }


  async function updateStudent(id, { name, grade, group }) {
    const { data } = await studentsApi.update(id, {
      name,
      grade: Number(grade),
      group
    })
    const idx = students.value.findIndex(s => s.id === id)
    if (idx !== -1) {
      students.value[idx] = data
    }
    return data
  }


  async function deleteStudent(id) {
    await studentsApi.remove(id)
    students.value = students.value.filter(s => s.id !== id)
  }


  async function deleteStudents(ids) {
    for (const id of ids) {
      await studentsApi.remove(id)
    }
    students.value = students.value.filter(s => !ids.includes(s.id))
  }


  async function boostGrade(id) {
    const student = students.value.find(s => s.id === id)
    if (!student) throw new Error('Студент не найден')
    if (student.grade >= 100) return student

    const newGrade = Math.min(100, student.grade + 5)
    const { data } = await studentsApi.update(id, { grade: newGrade })
    const idx = students.value.findIndex(s => s.id === id)
    if (idx !== -1) {
      students.value[idx] = data
    }
    return data
  }

  return {
    students,
    loading,
    error,
    studentsCount,
    averageGrade,
    failedCount,
    bestStudent,
    groupStats,
    getStudentById,
    fetchStudents,
    fetchStudentById,
    addStudent,
    updateStudent,
    deleteStudent,
    deleteStudents,
    boostGrade
  }
})
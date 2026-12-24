import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_KEY = 'tasks'
const EMPLOYEES_KEY = 'employees'

const INITIAL_TASKS = [
  {
    id: 1,
    title: 'Настроить CI/CD',
    description: 'Подключить автоматические тесты и деплой на staging.',
    assignee: 1,
    priority: 'high',
    status: 'in_progress',
    dueDate: '2026-12-20',
    category: 'devops',
    createdAt: '2026-12-01T10:00:00Z'
  },
  {
    id: 2,
    title: 'Рефакторинг модуля авторизации',
    description: 'Вынести логику в composable, покрыть тестами.',
    assignee: 2,
    priority: 'medium',
    status: 'open',
    dueDate: '2026-12-25',
    category: 'backend',
    createdAt: '2026-12-02T12:30:00Z'
  },
  {
    id: 3,
    title: 'Дизайн главной страницы',
    description: 'Согласовать макет с заказчиком.',
    assignee: 3,
    priority: 'low',
    status: 'done',
    dueDate: '2026-12-05',
    category: 'design',
    createdAt: '2026-11-28T09:15:00Z'
  },
  {
    id: 4,
    title: 'Критический баг в корзине',
    description: 'При добавлении товара не обновляется счётчик.',
    assignee: 4,
    priority: 'critical',
    status: 'open',
    dueDate: '2026-12-10',
    category: 'bug',
    createdAt: '2026-12-08T08:00:00Z'
  },
  {
    id: 5,
    title: 'Обновить документацию API',
    description: 'Описать новые эндпоинты задач.',
    assignee: 2,
    priority: 'low',
    status: 'open',
    dueDate: '2026-12-30',
    category: 'docs',
    createdAt: '2026-12-03T14:00:00Z'
  }
]

const INITIAL_EMPLOYEES = [
  { id: 1, name: 'Иван Петров' },
  { id: 2, name: 'Мария Сидорова' },
  { id: 3, name: 'Алексей Смирнов' },
  { id: 4, name: 'Ольга Иванова' }
]

function loadFromStorage(key, defaultValue) {
  try {
    const saved = localStorage.getItem(key)
    if (saved !== null) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.warn('Не удалось прочитать', key, e)
  }
  return defaultValue
}

export const useTasksStore = defineStore('tasks', () => {
  // ===== STATE =====
  const tasks = ref(loadFromStorage(STORAGE_KEY, INITIAL_TASKS))
  const employees = ref(loadFromStorage(EMPLOYEES_KEY, INITIAL_EMPLOYEES))
  const loading = ref(false)
  const error = ref(null)

  const filters = ref({
    search: '',
    status: '',
    priority: ''
  })


  watch(
    tasks,
    (value) => localStorage.setItem(STORAGE_KEY, JSON.stringify(value)),
    { deep: true }
  )

  watch(
    employees,
    (value) => localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(value)),
    { deep: true }
  )


  const filteredTasks = computed(() => {
    const s = filters.value.search.trim().toLowerCase()
    return tasks.value.filter((t) => {
      if (s && !(`${t.title} ${t.description}`.toLowerCase().includes(s))) return false
      if (filters.value.status && t.status !== filters.value.status) return false
      if (filters.value.priority && t.priority !== filters.value.priority) return false
      return true
    })
  })

  const stats = computed(() => {
    const total = tasks.value.length
    const open = tasks.value.filter(t => t.status === 'open').length
    const inProgress = tasks.value.filter(t => t.status === 'in_progress').length
    const done = tasks.value.filter(t => t.status === 'done').length
    const critical = tasks.value.filter(t => t.priority === 'critical').length
    return { total, open, inProgress, done, critical }
  })

  const byCategory = computed(() => {
    const map = {}
    tasks.value.forEach(t => {
      map[t.category] = (map[t.category] || 0) + 1
    })
    return map
  })


  const getTaskById = (id) => {
    return tasks.value.find(t => t.id === Number(id)) || null
  }


  async function fetchTasks() {
    loading.value = true
    error.value = null
    try {
      await new Promise(resolve => setTimeout(resolve, 100))
    } catch (e) {
      error.value = e.message || 'Не удалось загрузить задачи'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function fetchTaskById(id) {
    loading.value = true
    error.value = null
    try {
      await new Promise(resolve => setTimeout(resolve, 100))
      return getTaskById(id)
    } catch (e) {
      error.value = e.message || 'Не удалось загрузить задачу'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function fetchEmployees() {
    loading.value = true
    try {
      await new Promise(resolve => setTimeout(resolve, 100))
    } finally {
      loading.value = false
    }
  }

  async function createTask(payload) {
    const newTask = {
      ...payload,
      id: Date.now(),
      assignee: Number(payload.assignee),
      createdAt: new Date().toISOString()
    }
    tasks.value.unshift(newTask)
    return newTask
  }

  async function updateTask(id, payload) {
    const idx = tasks.value.findIndex(t => t.id === id)
    if (idx !== -1) {
      tasks.value[idx] = {
        ...tasks.value[idx],
        ...payload,
        assignee: payload.assignee ? Number(payload.assignee) : tasks.value[idx].assignee
      }
    }
    return tasks.value[idx]
  }

  async function deleteTask(id) {
    tasks.value = tasks.value.filter(t => t.id !== id)
  }

  function resetFilters() {
    filters.value = { search: '', status: '', priority: '' }
  }

  return {
    tasks, employees, loading, error, filters,
    filteredTasks, stats, byCategory,
    getTaskById,  
    fetchTasks, fetchTaskById, fetchEmployees,
    createTask, updateTask, deleteTask, resetFilters
  }
})
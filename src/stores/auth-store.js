import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('auth_token') || null)
  const failedAttempts = ref(Number(localStorage.getItem('failed_attempts') || 0))
  const lockUntil = ref(Number(localStorage.getItem('lock_until') || 0))

  const isAuthenticated = computed(() => !!token.value)
  const userName = computed(() => user.value?.name || 'Гость')

  const isLocked = computed(() => {
    if (lockUntil.value === 0) return false
    return Date.now() < lockUntil.value
  })

  const lockSecondsLeft = computed(() => {
    if (!isLocked.value) return 0
    return Math.ceil((lockUntil.value - Date.now()) / 1000)
  })

  function login(loginStr, password) {
    if (isLocked.value) {
      return {
        success: false,
        error: `Вход заблокирован. Попробуйте через ${lockSecondsLeft.value} сек.`
      }
    }

    if (loginStr === 'admin' && password === 'admin') {
      user.value = { id: 1, name: 'Администратор' }
      token.value = 'demo-token'
      failedAttempts.value = 0
      lockUntil.value = 0
      localStorage.setItem('auth_token', token.value)
      localStorage.setItem('failed_attempts', '0')
      localStorage.removeItem('lock_until')
      return { success: true }
    }

    failedAttempts.value++
    localStorage.setItem('failed_attempts', String(failedAttempts.value))

    if (failedAttempts.value >= 3) {
      lockUntil.value = Date.now() + 10 * 1000
      localStorage.setItem('lock_until', String(lockUntil.value))
      return {
        success: false,
        error: 'Слишком много попыток. Вход заблокирован на 10 секунд.'
      }
    }

    return {
      success: false,
      error: `Неверный логин или пароль. Осталось попыток: ${3 - failedAttempts.value}`
    }
  }

  function logout() {
    user.value = null
    token.value = null
    failedAttempts.value = 0
    lockUntil.value = 0
    localStorage.removeItem('auth_token')
    localStorage.setItem('failed_attempts', '0')
    localStorage.removeItem('lock_until')
  }

  function restore() {
    if (token.value && !user.value) {
      user.value = { id: 1, name: 'Администратор' }
    }
  }

  return {
    user, token, failedAttempts, lockUntil,
    isAuthenticated, userName, isLocked, lockSecondsLeft,
    login, logout, restore
  }
})
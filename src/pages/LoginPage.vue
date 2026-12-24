<template>
  <div class="login-bg flex flex-center" style="width: 100vw; height: 100vh;">
    <q-card class="q-pa-md login-card" style="width: 380px; max-width: 90vw">
      <q-card-section class="text-center">
        <q-icon name="lock" size="48px" color="primary" class="q-mb-sm" />
        <div class="text-h5 text-weight-bold">Task Tracker</div>
        <div class="text-grey-7">Войдите в систему</div>
      </q-card-section>

      <q-card-section>
        <q-form @submit.prevent="onSubmit" class="q-gutter-md">
          <q-input
            v-model="login"
            label="Логин"
            outlined
            :rules="[v => !!v || 'Введите логин']"
            :disable="auth.isLocked"
          >
            <template #prepend><q-icon name="person" /></template>
          </q-input>

          <q-input
            v-model="password"
            label="Пароль"
            type="password"
            outlined
            :rules="[v => !!v || 'Введите пароль']"
            :disable="auth.isLocked"
          >
            <template #prepend><q-icon name="vpn_key" /></template>
          </q-input>

          <q-banner v-if="error" class="bg-negative text-white rounded q-mb-sm">
            {{ error }}
          </q-banner>

          <q-banner v-if="auth.isLocked" class="bg-warning text-black rounded q-mb-sm">
            <q-icon name="lock" class="q-mr-sm" />
            Вход заблокирован. Попробуйте через {{ auth.lockSecondsLeft }} сек.
          </q-banner>

          <q-btn
            type="submit"
            label="Войти"
            color="primary"
            class="full-width"
            :loading="loading"
            :disable="auth.isLocked"
          />
        </q-form>
      </q-card-section>

      <q-card-section class="text-caption text-grey-7 text-center">
        Демо: admin / admin
        <div v-if="auth.failedAttempts > 0" class="text-negative q-mt-xs">
          Неудачных попыток: {{ auth.failedAttempts }} / 3
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth-store'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const login = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

let timer = null

const onSubmit = () => {
  loading.value = true
  error.value = ''

  const result = auth.login(login.value, password.value)

  if (result.success) {
    const redirect = route.query.redirect || { name: 'dashboard' }
    router.push(redirect)
  } else {
    error.value = result.error
  }
  loading.value = false
}

const startTimer = () => {
  timer = setInterval(() => {
    if (!auth.isLocked && timer) {
      clearInterval(timer)
      timer = null
    }
  }, 1000)
}

if (auth.isLocked) startTimer()

watch(() => auth.isLocked, (locked) => {
  if (locked && !timer) startTimer()
  if (!locked && timer) {
    clearInterval(timer)
    timer = null
  }
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.login-bg {
  background: linear-gradient(135deg, #1e1e2f 0%, #2a2a40 100%);
}
.login-card {
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}
</style>
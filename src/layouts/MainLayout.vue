<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn flat dense round icon="menu" @click="toggleDrawer" />

        <q-toolbar-title>
          <router-link :to="{ name: 'dashboard' }" class="text-white no-underline">
            Task Tracker
          </router-link>
        </q-toolbar-title>

        <div class="q-gutter-sm row items-center">
          <q-btn flat :to="{ name: 'dashboard' }" label="Обзор" icon="dashboard" />
          <q-btn flat :to="{ name: 'tasks' }" label="Задачи" icon="task_alt" />
          <q-btn flat :to="{ name: 'students' }" label="Студенты" icon="school" />
          <q-btn flat :to="{ name: 'about' }" label="О проекте" icon="info" />
        </div>

       <!-- Меню выбора темы -->
<q-btn flat round :icon="themeIcon">
  <q-tooltip>Тема: {{ themeLabel }}</q-tooltip>
  <q-menu>
    <q-list style="min-width: 180px">
      <q-item-label header>Выбор темы</q-item-label>
      <q-separator />
      
      <q-item
        clickable
        v-close-popup
        @click="setTheme('light')"
        :active="currentTheme === 'light'"
      >
        <q-item-section avatar>
          <q-icon name="brightness_5" />
        </q-item-section>
        <q-item-section>Светлая</q-item-section>
        <q-item-section side v-if="currentTheme === 'light'">
          <q-icon name="check" color="primary" />
        </q-item-section>
      </q-item>

      <q-item
        clickable
        v-close-popup
        @click="setTheme('dark')"
        :active="currentTheme === 'dark'"
      >
        <q-item-section avatar>
          <q-icon name="brightness_4" />
        </q-item-section>
        <q-item-section>Тёмная</q-item-section>
        <q-item-section side v-if="currentTheme === 'dark'">
          <q-icon name="check" color="primary" />
        </q-item-section>
      </q-item>

      <q-item
        clickable
        v-close-popup
        @click="setTheme('auto')"
        :active="currentTheme === 'auto'"
      >
        <q-item-section avatar>
          <q-icon name="settings_brightness" />
        </q-item-section>
        <q-item-section>Авто</q-item-section>
        <q-item-section side v-if="currentTheme === 'auto'">
          <q-icon name="check" color="primary" />
        </q-item-section>
      </q-item>
    </q-list>
  </q-menu>
</q-btn>

        <q-btn flat icon="person">
          <q-icon name="person" class="q-mr-xs" />
          <span class="q-mr-xs">{{ auth.userName }}</span>
          <q-menu>
            <q-list style="min-width: 180px">
              <q-item-label header>Меню</q-item-label>
              <q-separator />
              <q-item clickable v-close-popup @click="logout">
                <q-item-section avatar><q-icon name="logout" /></q-item-section>
                <q-item-section>Выйти</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '../stores/auth-store'

const router = useRouter()
const $q = useQuasar()
const auth = useAuthStore()

const drawerOpen = ref(false)
const toggleDrawer = () => { drawerOpen.value = !drawerOpen.value }

const logout = () => {
  auth.logout()
  router.push({ name: 'login' })
}


const currentTheme = ref(localStorage.getItem('theme') || 'auto')

const themeIcon = computed(() => {
  if (currentTheme.value === 'light') return 'brightness_5'
  if (currentTheme.value === 'dark') return 'brightness_4'
  return 'settings_brightness'
})

const themeLabel = computed(() => {
  if (currentTheme.value === 'light') return 'Светлая'
  if (currentTheme.value === 'dark') return 'Тёмная'
  return 'Авто'
})

function setTheme(theme) {
  currentTheme.value = theme
  localStorage.setItem('theme', theme)
  
  if (theme === 'auto') {
    $q.dark.set('auto')  
  } else {
    $q.dark.set(theme === 'dark')  
  }
}


onMounted(() => {
  setTheme(currentTheme.value)
})
</script>
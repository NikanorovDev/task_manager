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
          <q-btn
            flat
            :to="{ name: 'dashboard' }"
            label="Обзор"
            icon="dashboard"
          />
          <q-btn
            flat
            :to="{ name: 'tasks' }"
            label="Задачи"
            icon="task_alt"
          />
          <q-btn
            flat
            :to="{ name: 'students' }"
            label="Студенты"
            icon="school"
          />
          <q-btn
            flat
            :to="{ name: 'about' }"
            label="О проекте"
            icon="info"
          />
        </div>

        <q-btn
          flat
          round
          :icon="$q.dark.isActive ? 'brightness_5' : 'brightness_4'"
          @click="$q.dark.toggle()"
        >
          <q-tooltip>
            {{ $q.dark.isActive ? 'Светлая тема' : 'Тёмная тема' }}
          </q-tooltip>
        </q-btn>

        <q-btn flat round icon="person">
          <q-menu>
            <q-list style="min-width: 180px">
              <q-item-label header>{{ auth.userName }}</q-item-label>
              <q-separator />
              <q-item clickable v-close-popup @click="logout">
                <q-item-section avatar><q-icon name="logout" /></q-item-section>
                <q-item-section>Выйти</q-item-section>
              </q-item>
              
            </q-list>
            <q-item clickable v-ripple :to="{ name: 'books' }">
  <q-item-section avatar>
    <q-icon name="menu_book" />
  </q-item-section>
  <q-item-section>
    <q-item-label>Каталог книг</q-item-label>
  </q-item-section>
</q-item>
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
import { ref } from 'vue'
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
</script>
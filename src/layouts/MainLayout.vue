<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-toolbar-title>
          <router-link
            :to="{ name: 'dashboard' }"
            class="text-white no-underline"
          >
            Task Tracker
          </router-link>
        </q-toolbar-title>

        <!-- Кнопка переключения темы -->
        <q-btn
          flat
          round
          :icon="$q.dark.isActive ? 'brightness_5' : 'brightness_4'"
          @click="$q.dark.toggle()"
        >
          <q-tooltip>
            {{ $q.dark.isActive ? "Светлая тема" : "Тёмная тема" }}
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
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth-store";

const router = useRouter();
const auth = useAuthStore();

const logout = () => {
  auth.logout();
  router.push({ name: "login" });
};
</script>

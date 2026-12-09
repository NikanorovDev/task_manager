<template>
  <!-- Тёмный градиентный фон для страницы входа -->
  <div class="login-bg flex flex-center" style="width: 100vw; height: 100vh">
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
            :rules="[(v) => !!v || 'Введите логин']"
          >
            <template #prepend><q-icon name="person" /></template>
          </q-input>

          <q-input
            v-model="password"
            label="Пароль"
            type="password"
            outlined
            :rules="[(v) => !!v || 'Введите пароль']"
          >
            <template #prepend><q-icon name="vpn_key" /></template>
          </q-input>

          <q-banner v-if="error" class="bg-negative text-white rounded q-mb-sm">
            {{ error }}
          </q-banner>

          <q-btn
            type="submit"
            label="Войти"
            color="primary"
            class="full-width"
            :loading="loading"
          />
        </q-form>
      </q-card-section>

      <q-card-section class="text-caption text-grey-7 text-center">
        Демо: admin / admin
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useAuthStore } from "../stores/auth-store";

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();

const login = ref("");
const password = ref("");
const error = ref("");
const loading = ref(false);

const onSubmit = async () => {
  loading.value = true;
  error.value = "";

  const success = auth.login(login.value, password.value);

  if (success) {
    const redirect = route.query.redirect || { name: "dashboard" };
    router.push(redirect);
  } else {
    error.value = "Неверный логин или пароль";
  }
  loading.value = false;
};
</script>

<style scoped>
/* Тёмный градиент, который отлично смотрится всегда */
.login-bg {
  background: linear-gradient(135deg, #1e1e2f 0%, #2a2a40 100%);
}

/* Адаптация карточки под тёмный фон */
.login-card {
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}
</style>

<template>
  <q-card class="q-pa-md" style="width: 350px">
    <q-card-section class="text-h6 text-center">Вход в систему</q-card-section>
    <q-card-section>
      <q-form @submit.prevent="onSubmit" class="q-gutter-md">
        <q-input v-model="login" label="Логин (admin)" outlined />
        <q-input
          v-model="password"
          label="Пароль (admin)"
          type="password"
          outlined
        />
        <q-banner v-if="error" class="bg-negative text-white rounded">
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

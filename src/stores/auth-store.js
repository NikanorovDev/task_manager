import { ref, computed } from "vue";
import { defineStore } from "pinia";

export const useAuthStore = defineStore("auth", () => {
  const user = ref(null);
  const token = ref(localStorage.getItem("auth_token") || null);

  const isAuthenticated = computed(() => !!token.value);
  const userName = computed(() => user.value?.name || "Гость");

  function login(loginStr, password) {
    if (loginStr === "admin" && password === "admin") {
      user.value = { id: 1, name: "Администратор" };
      token.value = "demo-token";
      localStorage.setItem("auth_token", token.value);
      return true;
    }
    return false;
  }

  function logout() {
    user.value = null;
    token.value = null;
    localStorage.removeItem("auth_token");
  }

  function restore() {
    if (token.value && !user.value) {
      user.value = { id: 1, name: "Администратор" };
    }
  }

  return { user, token, isAuthenticated, userName, login, logout, restore };
});

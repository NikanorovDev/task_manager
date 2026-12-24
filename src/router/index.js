import { route } from 'quasar/wrappers'
import { createRouter, createWebHistory } from 'vue-router'
import routes from './routes'

export default route(function () {
  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createWebHistory('/')
  })


  Router.beforeEach((to, from) => {
    const authStore = import('../stores/auth-store').then(({ useAuthStore }) => {
      const auth = useAuthStore()
      auth.restore()

      const requiresAuth = to.matched.some((r) => r.meta.requiresAuth)

      if (requiresAuth && !auth.isAuthenticated) {
        return { name: 'login', query: { redirect: to.fullPath } }
      }
      if (to.name === 'login' && auth.isAuthenticated) {
        return { name: 'dashboard' }
      }
      return true
    })

    return authStore
  })

  return Router
})
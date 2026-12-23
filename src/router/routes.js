const routes = [
  {
    path: "/login",
    component: () => import("../layouts/AuthLayout.vue"),
    children: [
      {
        path: "",
        name: "login",
        component: () => import("../pages/LoginPage.vue"),
      },
    ],
  },
  {
    path: "/",
    component: () => import("../layouts/MainLayout.vue"),
    meta: { requiresAuth: true },
    children: [
      {
        path: "",
        name: "dashboard",
        component: () => import("../pages/DashboardPage.vue"),
      },
      {
        path: "tasks",
        name: "tasks",
        component: () => import("../pages/TasksPage.vue"),
      },
      {
        path: "tasks/:id",
        name: "task-detail",
        component: () => import("../pages/TaskDetailPage.vue"),
      },
      { path: 'students', name: 'students', component: () => import('../pages/StudentsPage.vue') },
      { path: 'students', name: 'students', component: () => import('../pages/StudentsPage.vue') },
      { path: 'students/:id', name: 'student-detail', component: () => import('../pages/StudentPage.vue') },
      { path: 'about', name: 'about', component: () => import('../pages/AboutPage.vue') }
    ],
  },
  {
    path: "/:catchAll(.*)*",
    name: "not-found",
    component: () => import("../pages/NotFoundPage.vue"),
  },
];

export default routes;

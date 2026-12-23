import { ref, computed } from "vue";
import { defineStore } from "pinia";

export const useTasksStore = defineStore("tasks", () => {
  const tasks = ref([
    {
      id: 1,
      title: "Настроить CI/CD",
      description: "Подключить автоматические тесты и деплой на staging.",
      assignee: 1,
      priority: "high",
      status: "in_progress",
      dueDate: "2026-12-20",
      category: "devops",
      createdAt: "2026-12-01T10:00:00Z",
    },
    {
      id: 2,
      title: "Рефакторинг модуля авторизации",
      description: "Вынести логику в composable, покрыть тестами.",
      assignee: 2,
      priority: "medium",
      status: "open",
      dueDate: "2026-12-25",
      category: "backend",
      createdAt: "2026-12-02T12:30:00Z",
    },
    {
      id: 3,
      title: "Дизайн главной страницы",
      description: "Согласовать макет с заказчиком.",
      assignee: 3,
      priority: "low",
      status: "done",
      dueDate: "2026-12-05",
      category: "design",
      createdAt: "2026-11-28T09:15:00Z",
    },
  ]);

  const employees = ref([
    { id: 1, name: "Иван Петров" },
    { id: 2, name: "Мария Сидорова" },
    { id: 3, name: "Алексей Смирнов" },
    { id: 4, name: "Ольга Иванова" },
  ]);

  const filters = ref({
    search: "",
    status: "",
    priority: "",
  });

  const filteredTasks = computed(() => {
    const s = filters.value.search.trim().toLowerCase();
    return tasks.value.filter((t) => {
      if (s && !`${t.title} ${t.description}`.toLowerCase().includes(s))
        return false;
      if (filters.value.status && t.status !== filters.value.status)
        return false;
      if (filters.value.priority && t.priority !== filters.value.priority)
        return false;
      return true;
    });
  });

  const stats = computed(() => {
    const total = tasks.value.length;
    const open = tasks.value.filter((t) => t.status === "open").length;
    const inProgress = tasks.value.filter(
      (t) => t.status === "in_progress",
    ).length;
    const done = tasks.value.filter((t) => t.status === "done").length;
    return { total, open, inProgress, done };
  });

  //actions
  function createTask(payload) {
    const newTask = {
      ...payload,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };
    tasks.value.unshift(newTask);
    return newTask;
  }

  function updateTask(id, payload) {
    const idx = tasks.value.findIndex((t) => t.id === id);
    if (idx !== -1) {
      tasks.value[idx] = { ...tasks.value[idx], ...payload };
    }
  }

  function updateTaskPriority(id, newPriority) {
  const idx = tasks.value.findIndex(t => t.id === id)
  if (idx !== -1) {
    tasks.value[idx].priority = newPriority
  }
}

  function deleteTask(id) {
    tasks.value = tasks.value.filter((t) => t.id !== id);
  }

  function deleteTasks(ids) {
  tasks.value = tasks.value.filter(t => !ids.includes(t.id))
}

  function resetFilters() {
    filters.value = { search: "", status: "", priority: "" };
  }

  return {
    tasks,
  employees,
  filters,
  filteredTasks,
  stats,
  createTask,
  updateTask,
  deleteTask,
  deleteTasks,       
  updateTaskPriority, 
  resetFilters
  };
});

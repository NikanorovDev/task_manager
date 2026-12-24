<template>
  <q-page padding>
    <q-breadcrumbs class="q-mb-md" active-color="primary">
      <q-breadcrumbs-el
        label="Главная"
        :to="{ name: 'dashboard' }"
        icon="home"
      />
      <q-breadcrumbs-el label="Задачи" icon="task_alt" />
    </q-breadcrumbs>

    <div class="row items-center q-mb-md">
      <div class="col">
        <div class="text-h4 text-weight-bold">
          <q-icon name="task_alt" color="primary" size="36px" class="q-mr-sm" />
          Задачи
        </div>
        <div class="text-subtitle1 text-grey-7">
          Показано: {{ store.filteredTasks.length }} из {{ store.tasks.length }}
        </div>
      </div>
    </div>

    <q-card flat bordered class="q-mb-md">
      <q-card-section>
        <div class="row q-gutter-md items-center q-mb-md">
          <div class="col-12 col-md-6">
            <q-input
              v-model="store.filters.search"
              outlined
              dense
              label="Поиск по названию..."
              clearable
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>

          <div class="col-auto">
            <q-btn
              flat
              color="grey-7"
              label="Сбросить"
              icon="refresh"
              @click="store.resetFilters"
            />
          </div>
        </div>

        <div class="row q-gutter-sm items-center">
          <div class="text-subtitle2 text-grey-7 q-mr-sm">Статус:</div>

          <q-chip
            :color="store.filters.status === '' ? 'primary' : 'grey-3'"
            :text-color="store.filters.status === '' ? 'white' : 'black'"
            clickable
            @click="store.filters.status = ''"
          >
            Все
          </q-chip>

          <q-chip
            :color="store.filters.status === 'open' ? 'info' : 'grey-3'"
            :text-color="store.filters.status === 'open' ? 'white' : 'black'"
            icon="radio_button_unchecked"
            clickable
            @click="store.filters.status = 'open'"
          >
            Открытые
          </q-chip>

          <q-chip
            :color="
              store.filters.status === 'in_progress' ? 'warning' : 'grey-3'
            "
            :text-color="
              store.filters.status === 'in_progress' ? 'white' : 'black'
            "
            icon="build"
            clickable
            @click="store.filters.status = 'in_progress'"
          >
            В работе
          </q-chip>

          <q-chip
            :color="store.filters.status === 'done' ? 'positive' : 'grey-3'"
            :text-color="store.filters.status === 'done' ? 'white' : 'black'"
            icon="check_circle"
            clickable
            @click="store.filters.status = 'done'"
          >
            Выполненные
          </q-chip>
        </div>
      </q-card-section>
    </q-card>

    <q-card flat bordered>
      <q-table
        :rows="store.filteredTasks"
        :columns="columns"
        row-key="id"
        :grid="$q.screen.lt.md"
        :pagination="{ rowsPerPage: 10 }"
        flat
        :rows-per-page-options="[5, 10, 25, 0]"
      >
        <template #body-cell-title="props">
          <q-td :props="props">
            <div class="text-weight-medium">{{ props.row.title }}</div>
            <div
              class="text-caption text-grey-7"
              style="
                max-width: 300px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
              "
            >
              {{ props.row.description }}
            </div>
          </q-td>
        </template>

        <template #body-cell-priority="props">
          <q-td :props="props">
            <q-chip
              dense
              :color="priorityColor(props.row.priority)"
              text-color="white"
              size="sm"
              :icon="priorityIcon(props.row.priority)"
            >
              {{ priorityLabel(props.row.priority) }}
            </q-chip>
          </q-td>
        </template>

        <template #body-cell-status="props">
          <q-td :props="props">
            <q-badge :color="statusColor(props.row.status)" class="q-pa-sm">
              <q-icon
                :name="statusIcon(props.row.status)"
                size="14px"
                class="q-mr-xs"
              />
              {{ statusLabel(props.row.status) }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-assignee="props">
          <q-td :props="props">
            <div class="row items-center q-gutter-sm">
              <q-avatar
                :color="avatarColor(props.row.assignee)"
                text-color="white"
                size="32px"
              >
                {{ getInitials(employeeName(props.row.assignee)) }}
              </q-avatar>
              <span>{{ employeeName(props.row.assignee) }}</span>
            </div>
          </q-td>
        </template>

        <template #body-cell-dueDate="props">
          <q-td :props="props">
            <div class="row items-center">
              <q-icon
                :name="isOverdue(props.row) ? 'warning' : 'event'"
                :color="isOverdue(props.row) ? 'negative' : 'grey-7'"
                size="18px"
                class="q-mr-xs"
              />
              <span
                :class="{
                  'text-negative text-weight-bold': isOverdue(props.row),
                }"
              >
                {{ props.row.dueDate || "—" }}
              </span>
            </div>
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props">
            <q-btn
              flat
              dense
              round
              icon="visibility"
              color="primary"
              @click="openDetail(props.row)"
            >
              <q-tooltip>Открыть</q-tooltip>
            </q-btn>
            <q-btn
              flat
              dense
              round
              icon="delete"
              color="negative"
              @click="confirmDelete(props.row)"
            >
              <q-tooltip>Удалить</q-tooltip>
            </q-btn>
          </q-td>
        </template>

        <template #item="props">
          <div class="q-pa-xs col-12">
            <q-card flat bordered class="q-mb-sm">
              <q-card-section>
                <div class="row items-center q-mb-sm">
                  <div class="col">
                    <div class="text-subtitle1 text-weight-medium">
                      {{ props.row.title }}
                    </div>
                    <div class="text-caption text-grey-7">
                      {{ props.row.description }}
                    </div>
                  </div>
                  <q-avatar
                    :color="avatarColor(props.row.assignee)"
                    text-color="white"
                    size="40px"
                    class="q-ml-sm"
                  >
                    {{ getInitials(employeeName(props.row.assignee)) }}
                  </q-avatar>
                </div>
              </q-card-section>
              <q-card-section class="row items-center q-gutter-sm">
                <q-chip
                  dense
                  :color="priorityColor(props.row.priority)"
                  text-color="white"
                  size="sm"
                  :icon="priorityIcon(props.row.priority)"
                >
                  {{ priorityLabel(props.row.priority) }}
                </q-chip>
                <q-badge :color="statusColor(props.row.status)" class="q-pa-sm">
                  <q-icon
                    :name="statusIcon(props.row.status)"
                    size="14px"
                    class="q-mr-xs"
                  />
                  {{ statusLabel(props.row.status) }}
                </q-badge>
              </q-card-section>
              <q-card-actions align="right">
                <q-btn
                  flat
                  dense
                  color="primary"
                  label="Открыть"
                  @click="openDetail(props.row)"
                />
                <q-btn
                  flat
                  dense
                  color="negative"
                  label="Удалить"
                  @click="confirmDelete(props.row)"
                />
              </q-card-actions>
            </q-card>
          </div>
        </template>
      </q-table>
    </q-card>

    <q-page-sticky position="bottom-right" :offset="[18, 18]">
      <q-fab v-model="fabOpen" icon="add" direction="up" color="primary" glossy>
        <q-fab-action color="primary" @click="openCreate" icon="task_alt">
          <q-tooltip
            anchor="center left"
            self="center right"
            :offset="[10, 10]"
          >
            Новая задача
          </q-tooltip>
        </q-fab-action>
      </q-fab>
    </q-page-sticky>

   <TaskFormDialog
  v-model="dialogOpen"
  :task="editingTask"
  :saving="saving"
  :employees="store.employees"
  @save="onSave"
/>
  </q-page>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { useTasksStore } from "../stores/tasks-store";
import TaskFormDialog from '../components/TaskFormDialog.vue'

const formRef = ref(null)

const editingTask = ref(null)
const saving = ref(false)

const router = useRouter();
const $q = useQuasar();
const store = useTasksStore();

const dialogOpen = ref(false);
const fabOpen = ref(false);
const step = ref(1);

const form = reactive({
  title: "",
  description: "",
  assignee: "",
  priority: "medium",
  status: "open",
  dueDate: "",
  category: "",
});

const employeeOptions = computed(() =>
  store.employees.map((e) => ({ label: e.name, value: e.id })),
);

const priorityOptions = [
  { label: "Низкий", value: "low" },
  { label: "Средний", value: "medium" },
  { label: "Высокий", value: "high" },
  { label: "Критический", value: "critical" },
];

const statusOptions = [
  { label: "Открыта", value: "open" },
  { label: "В работе", value: "in_progress" },
  { label: "Выполнена", value: "done" },
  { label: "Закрыта", value: "closed" },
];

const categoryOptions = [
  { label: "Разработка", value: "dev", icon: "code" },
  { label: "Backend", value: "backend", icon: "storage" },
  { label: "DevOps", value: "devops", icon: "cloud" },
  { label: "Дизайн", value: "design", icon: "palette" },
  { label: "Баг", value: "bug", icon: "bug_report" },
  { label: "Документация", value: "docs", icon: "description" },
];

const columns = [
  {
    name: "title",
    label: "Название",
    field: "title",
    align: "left",
    sortable: true,
  },
  {
    name: "priority",
    label: "Приоритет",
    field: "priority",
    align: "center",
    sortable: true,
  },
  {
    name: "status",
    label: "Статус",
    field: "status",
    align: "center",
    sortable: true,
  },
  {
    name: "assignee",
    label: "Исполнитель",
    field: "assignee",
    align: "left",
    sortable: true,
  },
  {
    name: "dueDate",
    label: "Срок",
    field: "dueDate",
    align: "center",
    sortable: true,
  },
  { name: "actions", label: "", field: "actions", align: "center" },
];

const priorityMap = {
  low: "Низкий",
  medium: "Средний",
  high: "Высокий",
  critical: "Критический",
};
const priorityColorMap = {
  low: "grey",
  medium: "info",
  high: "warning",
  critical: "negative",
};
const priorityIconMap = {
  low: "arrow_downward",
  medium: "remove",
  high: "arrow_upward",
  critical: "fireplace",
};
const priorityLabel = (p) => priorityMap[p] || "—";
const priorityColor = (p) => priorityColorMap[p] || "grey";
const priorityIcon = (p) => priorityIconMap[p] || "help";

const statusMap = {
  open: "Открыта",
  in_progress: "В работе",
  done: "Выполнена",
  closed: "Закрыта",
};
const statusColorMap = {
  open: "info",
  in_progress: "warning",
  done: "positive",
  closed: "grey",
};
const statusIconMap = {
  open: "radio_button_unchecked",
  in_progress: "hourglass_top",
  done: "check_circle",
  closed: "cancel",
};
const statusLabel = (s) => statusMap[s] || "—";
const statusColor = (s) => statusColorMap[s] || "grey";
const statusIcon = (s) => statusIconMap[s] || "help";

const avatarColors = [
  "primary",
  "secondary",
  "accent",
  "positive",
  "negative",
  "info",
  "warning",
  "purple",
  "deep-orange",
];
const avatarColor = (id) => avatarColors[(id - 1) % avatarColors.length];

const employeeName = (id) =>
  store.employees.find((e) => e.id === id)?.name || "—";

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const isOverdue = (task) => {
  if (!task.dueDate || task.status === "done" || task.status === "closed")
    return false;
  return new Date(task.dueDate) < new Date();
};

const openCreate = () => {
  Object.assign(form, {
    title: "",
    description: "",
    assignee: "",
    priority: "medium",
    status: "open",
    dueDate: "",
    category: "",
  });
  step.value = 1;
  fabOpen.value = false;
  dialogOpen.value = true;
};

const openDetail = (task) => {
  router.push({ name: "task-detail", params: { id: task.id } });
};

const submit = async () => {

  if (formRef.value) {
    const valid = await formRef.value.validate()
    if (!valid) return
  }

  saving.value = true
  try {
    const payload = {
      title: form.title,
      description: form.description,
      assignee: Number(form.assignee),  // ← ВАЖНО: число!
      priority: form.priority,
      status: form.status,
      dueDate: form.dueDate,
      category: form.category
    }

    if (editingTask.value) {
      await store.updateTask(editingTask.value.id, payload)
      $q.notify({
        type: 'positive',
        message: 'Задача обновлена',
        icon: 'check_circle',
        position: 'top'
      })
    } else {
      await store.createTask(payload)
      $q.notify({
        type: 'positive',
        message: 'Задача создана',
        icon: 'add_task',
        position: 'top'
      })
    }

    dialogOpen.value = false
    resetForm()
  } catch (e) {
    $q.notify({
      type: 'negative',
      message: 'Не удалось сохранить: ' + (e.message || 'ошибка'),
      icon: 'error',
      position: 'top'
    })

  } finally {
    saving.value = false
  }
}


function resetForm() {
  Object.assign(form, {
    title: '',
    description: '',
    assignee: '',
    priority: 'medium',
    status: 'open',
    dueDate: '',
    category: ''
  })
  editingTask.value = null
}

const confirmDelete = (task) => {
  $q.dialog({
    title: "Удалить задачу?",
    message: `«${task.title}» будет удалена безвозвратно.`,
    cancel: true,
    persistent: true,
    ok: { label: "Удалить", color: "negative" },
    cancel: { label: "Отмена", flat: true },
  }).onOk(() => {
    store.deleteTask(task.id);
    $q.notify({
      type: "positive",
      message: "Задача удалена",
      position: "top",
      icon: "delete",
    });
  });
};

async function onSave(payload) {
  saving.value = true
  try {
    if (editingTask.value) {
      await store.updateTask(editingTask.value.id, payload)
      $q.notify({ type: 'positive', message: 'Задача обновлена', position: 'top' })
    } else {
      await store.createTask(payload)
      $q.notify({ type: 'positive', message: 'Задача создана', position: 'top' })
    }
    dialogOpen.value = false
    editingTask.value = null
  } catch (e) {
    $q.notify({
      type: 'negative',
      message: 'Не удалось сохранить: ' + (e.message || 'ошибка'),
      position: 'top'
    })
   
  } finally {
    saving.value = false
  }
}

</script>

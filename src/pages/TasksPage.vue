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

    <q-dialog v-model="dialogOpen" persistent maximized>
      <q-card>
        <q-bar class="bg-primary text-white">
          <q-toolbar-title>
            <q-icon name="add_task" class="q-mr-sm" />
            Создание новой задачи
          </q-toolbar-title>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-bar>

        <q-card-section class="q-pa-lg">
          <q-stepper
            v-model="step"
            header-nav
            ref="stepper"
            color="primary"
            animated
            class="bg-grey-1"
            style="max-width: 700px; margin: 0 auto"
          >
            <q-step
              :name="1"
              title="Основное"
              icon="description"
              :done="step > 1"
            >
              <q-card flat class="q-pa-md">
                <q-card-section>
                  <div class="text-h6 q-mb-md">Расскажите о задаче</div>

                  <q-input
                    v-model="form.title"
                    label="Название задачи *"
                    outlined
                    class="q-mb-md"
                    :rules="[
                      (v) =>
                        (!!v && v.trim().length >= 3) || 'Минимум 3 символа',
                    ]"
                  >
                    <template #prepend><q-icon name="title" /></template>
                  </q-input>

                  <q-input
                    v-model="form.description"
                    label="Описание"
                    type="textarea"
                    outlined
                    rows="4"
                  >
                    <template #prepend><q-icon name="notes" /></template>
                  </q-input>
                </q-card-section>
              </q-card>

              <div class="row justify-end q-mt-md">
                <q-btn
                  label="Далее"
                  color="primary"
                  icon-right="arrow_forward"
                  @click="step = 2"
                  :disable="!form.title || form.title.trim().length < 3"
                />
              </div>
            </q-step>

            <q-step :name="2" title="Детали" icon="settings" :done="step > 2">
              <q-card flat class="q-pa-md">
                <q-card-section>
                  <div class="text-h6 q-mb-md">
                    Назначьте исполнителя и приоритет
                  </div>

                  <q-select
                    v-model="form.assignee"
                    label="Исполнитель *"
                    outlined
                    emit-value
                    map-options
                    :options="employeeOptions"
                    class="q-mb-md"
                    :rules="[(v) => !!v || 'Выберите исполнителя']"
                  >
                    <template #prepend><q-icon name="person" /></template>
                  </q-select>

                  <div class="row q-gutter-md">
                    <div class="col-12 col-sm-6">
                      <q-select
                        v-model="form.priority"
                        label="Приоритет *"
                        outlined
                        emit-value
                        map-options
                        :options="priorityOptions"
                        :rules="[(v) => !!v || 'Выберите приоритет']"
                      >
                        <template #prepend><q-icon name="flag" /></template>
                      </q-select>
                    </div>
                    <div class="col-12 col-sm-6">
                      <q-select
                        v-model="form.status"
                        label="Статус *"
                        outlined
                        emit-value
                        map-options
                        :options="statusOptions"
                        :rules="[(v) => !!v || 'Выберите статус']"
                      >
                        <template #prepend><q-icon name="info" /></template>
                      </q-select>
                    </div>
                  </div>
                </q-card-section>
              </q-card>

              <div class="row justify-between q-mt-md">
                <q-btn
                  flat
                  label="Назад"
                  color="grey-7"
                  icon="arrow_back"
                  @click="step = 1"
                />
                <q-btn
                  label="Далее"
                  color="primary"
                  icon-right="arrow_forward"
                  @click="step = 3"
                  :disable="!form.assignee || !form.priority || !form.status"
                />
              </div>
            </q-step>

            <q-step :name="3" title="Сроки" icon="event" :done="step > 3">
              <q-card flat class="q-pa-md">
                <q-card-section>
                  <div class="text-h6 q-mb-md">Укажите сроки и категорию</div>

                  <q-input
                    v-model="form.dueDate"
                    label="Срок выполнения *"
                    outlined
                    class="q-mb-md"
                    :rules="[(v) => !!v || 'Укажите срок']"
                  >
                    <template #prepend><q-icon name="event" /></template>
                    <template #append>
                      <q-icon name="event" class="cursor-pointer">
                        <q-popup-proxy
                          cover
                          transition-show="scale"
                          transition-hide="scale"
                        >
                          <q-date v-model="form.dueDate" mask="YYYY-MM-DD">
                            <div class="row items-center justify-end">
                              <q-btn
                                v-close-popup
                                label="Закрыть"
                                color="primary"
                                flat
                              />
                            </div>
                          </q-date>
                        </q-popup-proxy>
                      </q-icon>
                    </template>
                  </q-input>

                  <q-option-group
                    v-model="form.category"
                    name="category"
                    :options="categoryOptions"
                    label="Категория *"
                    color="primary"
                    :rules="[(v) => !!v || 'Выберите категорию']"
                  />
                </q-card-section>
              </q-card>

              <div class="row justify-between q-mt-md">
                <q-btn
                  flat
                  label="Назад"
                  color="grey-7"
                  icon="arrow_back"
                  @click="step = 2"
                />
                <q-btn
                  label="Создать задачу"
                  color="positive"
                  icon-right="check"
                  @click="submit"
                  :disable="!form.dueDate || !form.category"
                />
              </div>
            </q-step>
          </q-stepper>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { useTasksStore } from "../stores/tasks-store";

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

const submit = () => {
  store.createTask({ ...form });
  dialogOpen.value = false;
  $q.notify({
    type: "positive",
    message: "Задача успешно создана!",
    position: "top",
    icon: "check_circle",
  });
};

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
</script>

<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <div class="col">
        <div class="text-h5">Задачи</div>
        <div class="text-grey-7">Всего: {{ store.filteredTasks.length }}</div>
      </div>
      <div class="col-auto">
        <q-btn
          color="primary"
          label="Новая задача"
          icon="add"
          @click="dialogOpen = true"
        />
      </div>
    </div>

    <q-card flat bordered class="q-mb-md">
      <q-card-section>
        <div class="row q-gutter-md">
          <div class="col-12 col-sm-6 col-md-4">
            <q-input
              v-model="store.filters.search"
              outlined
              dense
              label="Поиск"
              clearable
            />
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              v-model="store.filters.status"
              outlined
              dense
              label="Статус"
              clearable
              :options="statusOptions"
              emit-value
              map-options
            />
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              v-model="store.filters.priority"
              outlined
              dense
              label="Приоритет"
              clearable
              :options="priorityOptions"
              emit-value
              map-options
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <q-table
      :rows="store.filteredTasks"
      :columns="columns"
      row-key="id"
      :grid="$q.screen.lt.md"
      :pagination="{ rowsPerPage: 10 }"
      flat
      bordered
    >
      <template #body-cell-priority="props">
        <q-td :props="props">
          <q-chip
            dense
            :color="priorityColor(props.row.priority)"
            text-color="white"
            size="sm"
          >
            {{ priorityLabel(props.row.priority) }}
          </q-chip>
        </q-td>
      </template>

      <template #body-cell-status="props">
        <q-td :props="props">
          <q-badge
            :color="statusColor(props.row.status)"
            :label="statusLabel(props.row.status)"
          />
        </q-td>
      </template>

      <template #body-cell-assignee="props">
        <q-td :props="props">{{ employeeName(props.row.assignee) }}</q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            dense
            round
            icon="delete"
            color="negative"
            @click="confirmDelete(props.row)"
          />
        </q-td>
      </template>

      <template #item="props">
        <div class="q-pa-xs col-12">
          <q-card flat bordered class="q-mb-sm">
            <q-card-section>
              <div class="text-subtitle1">{{ props.row.title }}</div>
              <div class="text-caption text-grey-7">
                {{ props.row.description }}
              </div>
            </q-card-section>
            <q-card-section class="row items-center q-gutter-sm">
              <q-chip
                dense
                :color="priorityColor(props.row.priority)"
                text-color="white"
                size="sm"
              >
                {{ priorityLabel(props.row.priority) }}
              </q-chip>
              <q-badge
                :color="statusColor(props.row.status)"
                :label="statusLabel(props.row.status)"
              />
              <span class="text-caption">{{
                employeeName(props.row.assignee)
              }}</span>
            </q-card-section>
          </q-card>
        </div>
      </template>
    </q-table>

    <q-dialog v-model="dialogOpen" persistent>
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">Новая задача</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form @submit.prevent="submit" class="q-gutter-md">
            <q-input
              v-model="form.title"
              label="Название *"
              outlined
              :rules="[(v) => !!v || 'Обязательное поле']"
            />
            <q-input
              v-model="form.description"
              label="Описание"
              type="textarea"
              outlined
              rows="3"
            />
            <q-select
              v-model="form.assignee"
              label="Исполнитель *"
              outlined
              emit-value
              map-options
              :options="employeeOptions"
              :rules="[(v) => !!v || 'Обязательное поле']"
            />
            <q-select
              v-model="form.priority"
              label="Приоритет *"
              outlined
              emit-value
              map-options
              :options="priorityOptions"
              :rules="[(v) => !!v || 'Обязательное поле']"
            />
            <q-select
              v-model="form.status"
              label="Статус *"
              outlined
              emit-value
              map-options
              :options="statusOptions"
              :rules="[(v) => !!v || 'Обязательное поле']"
            />
            <q-input
              v-model="form.dueDate"
              label="Срок выполнения *"
              outlined
              :rules="[(v) => !!v || 'Обязательное поле']"
            >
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
              inline
              :options="categoryOptions"
              label="Категория *"
              :rules="[(v) => !!v || 'Выберите категорию']"
            />

            <div class="row q-gutter-sm justify-end">
              <q-btn flat label="Отмена" color="grey-7" v-close-popup />
              <q-btn type="submit" label="Создать" color="primary" />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { useQuasar } from "quasar";
import { useTasksStore } from "../stores/tasks-store";

const $q = useQuasar();
const store = useTasksStore();

const dialogOpen = ref(false);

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
  { label: "Разработка", value: "dev" },
  { label: "Backend", value: "backend" },
  { label: "DevOps", value: "devops" },
  { label: "Дизайн", value: "design" },
  { label: "Баг", value: "bug" },
  { label: "Документация", value: "docs" },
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
const priorityLabel = (p) => priorityMap[p] || "—";
const priorityColor = (p) => priorityColorMap[p] || "grey";

const statusMap = {
  open: "Открыта",
  in_progress: "В работе",
  done: "Выполнена",
  closed: "Закрыта",
};
const statusColorMap = {
  open: "grey",
  in_progress: "info",
  done: "positive",
  closed: "negative",
};
const statusLabel = (s) => statusMap[s] || "—";
const statusColor = (s) => statusColorMap[s] || "grey";

const employeeName = (id) =>
  store.employees.find((e) => e.id === id)?.name || "—";

const submit = () => {
  store.createTask({ ...form });
  dialogOpen.value = false;
  Object.assign(form, {
    title: "",
    description: "",
    assignee: "",
    priority: "medium",
    status: "open",
    dueDate: "",
    category: "",
  });
  $q.notify({ type: "positive", message: "Задача создана", position: "top" });
};

const confirmDelete = (task) => {
  $q.dialog({
    title: "Удалить задачу?",
    message: `«${task.title}» будет удалена безвозвратно.`,
    cancel: true,
    persistent: true,
  }).onOk(() => {
    store.deleteTask(task.id);
    $q.notify({ type: "positive", message: "Задача удалена", position: "top" });
  });
};
</script>

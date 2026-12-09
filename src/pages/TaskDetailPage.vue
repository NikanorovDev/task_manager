<template>
  <q-page padding>
    <q-btn
      flat
      icon="arrow_back"
      label="К списку"
      :to="{ name: 'tasks' }"
      class="q-mb-md"
    />

    <q-card v-if="task" flat bordered>
      <q-card-section>
        <div class="row items-center q-mb-sm">
          <div class="text-h5 col">{{ task.title }}</div>
          <q-chip :color="priorityColor(task.priority)" text-color="white">
            {{ priorityLabel(task.priority) }}
          </q-chip>
        </div>
      </q-card-section>

      <!-- Вкладки (q-tabs) -->
      <q-tabs
        v-model="tab"
        dense
        class="text-grey"
        active-color="primary"
        indicator-color="primary"
        align="justify"
        narrow-indicator
      >
        <q-tab name="info" label="Информация" icon="info" />
        <q-tab name="description" label="Описание" icon="description" />
      </q-tabs>

      <q-separator />

      <!-- Панели вкладок (q-tab-panels) -->
      <q-tab-panels v-model="tab" animated>
        <q-tab-panel name="info">
          <div class="row q-gutter-md">
            <div class="col-12 col-sm-6 col-md-3">
              <div class="text-caption text-grey-7">Статус</div>
              <q-badge
                :color="statusColor(task.status)"
                :label="statusLabel(task.status)"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <div class="text-caption text-grey-7">Исполнитель</div>
              <div>{{ employeeName(task.assignee) }}</div>
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <div class="text-caption text-grey-7">Срок</div>
              <div>{{ task.dueDate || "—" }}</div>
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <div class="text-caption text-grey-7">Категория</div>
              <div>{{ task.category || "—" }}</div>
            </div>
          </div>
        </q-tab-panel>

        <q-tab-panel name="description">
          <p class="text-body1" style="white-space: pre-wrap">
            {{ task.description || "Описание отсутствует." }}
          </p>
        </q-tab-panel>
      </q-tab-panels>

      <q-separator />

      <q-card-actions align="right">
        <q-btn
          flat
          color="negative"
          label="Удалить"
          icon="delete"
          @click="confirmDelete"
        />
      </q-card-actions>
    </q-card>

    <q-card v-else flat bordered>
      <q-card-section>
        <div class="text-h6">Задача не найдена</div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { useTasksStore } from "../stores/tasks-store";

const route = useRoute();
const router = useRouter();
const $q = useQuasar();
const store = useTasksStore();

const tab = ref("info"); // Активная вкладка по умолчанию

const task = computed(() =>
  store.tasks.find((t) => t.id === Number(route.params.id)),
);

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

const confirmDelete = () => {
  $q.dialog({
    title: "Удалить задачу?",
    message: `«${task.value.title}» будет удалена.`,
    cancel: true,
    persistent: true,
  }).onOk(() => {
    store.deleteTask(task.value.id);
    $q.notify({ type: "positive", message: "Задача удалена", position: "top" });
    router.push({ name: "tasks" });
  });
};
</script>

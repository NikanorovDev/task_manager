<template>
  <q-page padding>
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="text-h4 text-weight-bold">Привет, {{ auth.userName }}!</div>
        <div class="text-subtitle1 text-grey-7">
          Вот сводка по твоим задачам на сегодня.
        </div>
      </div>
      <div class="col-auto">
        <q-btn
          color="primary"
          label="Новая задача"
          icon="add"
          :to="{ name: 'tasks' }"
        />
      </div>
    </div>

    <div class="row q-gutter-md q-mb-lg">
      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="text-white bg-primary">
          <q-card-section class="row items-center">
            <q-icon name="list" size="40px" class="q-mr-md" />
            <div>
              <div class="text-overline">Всего задач</div>
              <div class="text-h3 q-mb-none">{{ store.stats.total }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="text-white bg-info">
          <q-card-section class="row items-center">
            <q-icon name="pending" size="40px" class="q-mr-md" />
            <div>
              <div class="text-overline">Открыто</div>
              <div class="text-h3 q-mb-none">{{ store.stats.open }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="text-white bg-warning">
          <q-card-section class="row items-center">
            <q-icon name="build" size="40px" class="q-mr-md" />
            <div>
              <div class="text-overline">В работе</div>
              <div class="text-h3 q-mb-none">{{ store.stats.inProgress }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="text-white bg-positive">
          <q-card-section class="row items-center">
            <q-icon name="check_circle" size="40px" class="q-mr-md" />
            <div>
              <div class="text-overline">Выполнено</div>
              <div class="text-h3 q-mb-none">{{ store.stats.done }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <div class="row q-gutter-md">
      <div class="col-12 col-md-6">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-h6 q-mb-sm">Общий прогресс</div>
            <div class="text-caption text-grey-7 q-mb-md">
              Выполнено {{ store.stats.done }} из {{ store.stats.total }} задач
            </div>

            <q-linear-progress
              :value="progressValue"
              color="positive"
              size="25px"
              class="q-mb-md"
            >
              <div class="absolute-full flex flex-center">
                <q-badge
                  color="white"
                  text-color="primary"
                  :label="progressLabel"
                />
              </div>
            </q-linear-progress>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-6">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-h6 q-mb-sm">Требуют внимания</div>
            <q-list separator>
              <q-item v-for="task in criticalTasks" :key="task.id">
                <q-item-section avatar>
                  <q-avatar
                    color="negative"
                    text-color="white"
                    icon="priority_high"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ task.title }}</q-item-label>
                  <q-item-label caption>Срок: {{ task.dueDate }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-btn
                    flat
                    round
                    icon="chevron_right"
                    :to="{ name: 'task-detail', params: { id: task.id } }"
                  />
                </q-item-section>
              </q-item>
              <q-item v-if="criticalTasks.length === 0">
                <q-item-section class="text-grey-7 text-center">
                  Критических задач нет
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed } from "vue";
import { useAuthStore } from "../stores/auth-store";
import { useTasksStore } from "../stores/tasks-store";

const auth = useAuthStore();
const store = useTasksStore();

const progressValue = computed(() => {
  if (store.stats.total === 0) return 0;
  return store.stats.done / store.stats.total;
});

const progressLabel = computed(() => {
  return Math.round(progressValue.value * 100) + "%";
});

const criticalTasks = computed(() => {
  return store.tasks.filter(
    (t) => t.priority === "critical" && t.status !== "done",
  );
});
</script>

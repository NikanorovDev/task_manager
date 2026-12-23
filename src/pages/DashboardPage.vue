<template>
  <q-page padding>

    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="text-h4 text-weight-bold">Привет, {{ auth.userName }}! 👋</div>
        <div class="text-subtitle1 text-grey-7">Вот сводка по твоим задачам и студентам.</div>
      </div>
      <div class="col-auto">
        <q-btn color="primary" label="Новая задача" icon="add" :to="{ name: 'tasks' }" />
      </div>
    </div>


    <div class="text-h6 q-mb-md">
      <q-icon name="task_alt" color="primary" class="q-mr-sm" />
      Задачи
    </div>

    <div class="row q-gutter-md q-mb-lg">
      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="text-white bg-primary">
          <q-card-section class="row items-center">
            <q-icon name="list" size="40px" class="q-mr-md" />
            <div>
              <div class="text-overline">Всего задач</div>
              <div class="text-h3 q-mb-none">{{ tasksStore.stats.total }}</div>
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
              <div class="text-h3 q-mb-none">{{ tasksStore.stats.open }}</div>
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
              <div class="text-h3 q-mb-none">{{ tasksStore.stats.inProgress }}</div>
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
              <div class="text-h3 q-mb-none">{{ tasksStore.stats.done }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>


    <div class="text-h6 q-mb-md">
      <q-icon name="school" color="secondary" class="q-mr-sm" />
      Студенты
    </div>

    <div class="row q-gutter-md q-mb-lg">
      <div class="col-12 col-sm-6 col-md-4">
        <q-card flat bordered>
          <q-card-section class="row items-center">
            <q-icon name="groups" size="40px" color="secondary" class="q-mr-md" />
            <div>
              <div class="text-caption text-grey-7">Всего студентов</div>
              <div class="text-h4 q-mb-none">{{ studentsStore.studentsCount }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-4">
        <q-card flat bordered class="bg-negative text-white">
          <q-card-section class="row items-center">
            <q-icon name="warning" size="40px" class="q-mr-md" />
            <div>
              <div class="text-overline">Неуспевающих</div>
              <div class="text-h3 q-mb-none">{{ studentsStore.failedCount }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-4">
        <q-card flat bordered class="bg-positive text-white">
          <q-card-section class="row items-center">
            <q-icon name="emoji_events" size="40px" class="q-mr-md" />
            <div>
              <div class="text-overline">Лучший студент</div>
              <div v-if="studentsStore.bestStudent" class="text-h6 q-mb-none">
                {{ studentsStore.bestStudent.name }}
              </div>
              <div v-else class="text-h6 q-mb-none">—</div>
              <div
                v-if="studentsStore.bestStudent"
                class="text-overline"
              >
                Оценка: {{ studentsStore.bestStudent.grade }}
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>


    <div class="row q-gutter-md">
      <div class="col-12 col-md-6">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-h6 q-mb-sm">Общий прогресс задач</div>
            <div class="text-caption text-grey-7 q-mb-md">
              Выполнено {{ tasksStore.stats.done }} из {{ tasksStore.stats.total }} задач
            </div>

            <q-linear-progress
              :value="progressValue"
              color="positive"
              size="25px"
              class="q-mb-md"
            >
              <div class="absolute-full flex flex-center">
                <q-badge color="white" text-color="primary" :label="progressLabel" />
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
                  <q-avatar color="negative" text-color="white" icon="priority_high" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ task.title }}</q-item-label>
                  <q-item-label caption>Срок: {{ task.dueDate }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-btn flat round icon="chevron_right" :to="{ name: 'task-detail', params: { id: task.id } }" />
                </q-item-section>
              </q-item>
              <q-item v-if="criticalTasks.length === 0">
                <q-item-section class="text-grey-7 text-center">
                  Критических задач нет. Отличная работа! 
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
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth-store'
import { useTasksStore } from '../stores/tasks-store'
import { useStudentsStore } from '../stores/students-store'

const auth = useAuthStore()
const tasksStore = useTasksStore()
const studentsStore = useStudentsStore()

const progressValue = computed(() => {
  if (tasksStore.stats.total === 0) return 0
  return tasksStore.stats.done / tasksStore.stats.total
})

const progressLabel = computed(() => {
  return Math.round(progressValue.value * 100) + '%'
})

const criticalTasks = computed(() => {
  return tasksStore.tasks.filter(t => t.priority === 'critical' && t.status !== 'done')
})
</script>
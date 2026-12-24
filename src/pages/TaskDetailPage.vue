<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useTasksStore } from '../stores/tasks-store'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const store = useTasksStore()

const task = ref(null)
const loading = ref(false)
const dialogOpen = ref(false)

const taskStatus = computed(() => {
  if (!task.value) return null
  return task.value.status
})

const priorityMap = { low: 'Низкий', medium: 'Средний', high: 'Высокий', critical: 'Критический' }
const priorityColorMap = { low: 'grey', medium: 'info', high: 'warning', critical: 'negative' }
const priorityLabel = (p) => priorityMap[p] || '—'
const priorityColor = (p) => priorityColorMap[p] || 'grey'

const statusMap = { open: 'Открыта', in_progress: 'В работе', done: 'Выполнена', closed: 'Закрыта' }
const statusColorMap = { open: 'grey', in_progress: 'info', done: 'positive', closed: 'negative' }
const statusLabel = (s) => statusMap[s] || '—'
const statusColor = (s) => statusColorMap[s] || 'grey'

const employeeName = (id) => store.employees.find(e => e.id === id)?.name || '—'

async function loadTask() {
  loading.value = true
  try {

    task.value = store.getTaskById(route.params.id)
    
    if (!task.value) {
      $q.notify({
        type: 'negative',
        message: 'Задача не найдена',
        icon: 'error',
        position: 'top'
      })
      router.push({ name: 'tasks' })
    }
  } catch (e) {
    $q.notify({
      type: 'negative',
      message: 'Ошибка загрузки: ' + (e.message || ''),
      icon: 'error',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

onMounted(loadTask)

const openEdit = () => {
  dialogOpen.value = true
}

const confirmDelete = () => {
  $q.dialog({
    title: 'Удалить задачу?',
    message: `«${task.value.title}» будет удалена.`,
    cancel: true,
    persistent: true
  }).onOk(() => {
    store.deleteTask(task.value.id)
    $q.notify({
      type: 'positive',
      message: 'Задача удалена',
      icon: 'delete',
      position: 'top'
    })
    router.push({ name: 'tasks' })
  })
}

const formatDate = (val) => {
  if (!val) return '—'
  const [y, m, d] = val.split('-')
  return `${d}.${m}.${y}`
}
</script>

<template>
  <q-page padding>
    <q-breadcrumbs class="q-mb-md" active-color="primary">
      <q-breadcrumbs-el label="Главная" :to="{ name: 'dashboard' }" icon="home" />
      <q-breadcrumbs-el label="Задачи" :to="{ name: 'tasks' }" icon="task_alt" />
      <q-breadcrumbs-el label="Детали" icon="visibility" />
    </q-breadcrumbs>

    <q-inner-loading :showing="loading">
      <q-spinner-gears size="50px" color="primary" />
    </q-inner-loading>

    <q-card v-if="task" flat bordered>
      <q-card-section class="bg-primary text-white">
        <div class="row items-center">
          <div class="col">
            <div class="text-h4 text-weight-bold">
              {{ task.title }}
            </div>
            <div class="text-subtitle1">
              Категория: {{ task.category || '—' }}
            </div>
          </div>
          <div class="col-auto">
            <q-chip
              :color="priorityColor(task.priority)"
              text-color="white"
              size="lg"
            >
              <q-icon name="flag" class="q-mr-xs" />
              {{ priorityLabel(task.priority) }}
            </q-chip>
          </div>
        </div>
      </q-card-section>

      <q-card-section>
        <div class="text-body1 q-mb-md" style="white-space: pre-wrap;">
          {{ task.description || 'Описание отсутствует.' }}
        </div>

        <q-separator class="q-my-md" />

        <div class="row q-gutter-lg">
          <div class="col-12 col-sm-6 col-md-3">
            <q-card flat bordered class="text-center">
              <q-card-section>
                <div class="text-caption text-grey-7">Статус</div>
                <q-badge
                  :color="statusColor(task.status)"
                  class="q-pa-sm text-subtitle1 q-mt-sm"
                >
                  {{ statusLabel(task.status) }}
                </q-badge>
              </q-card-section>
            </q-card>
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-card flat bordered class="text-center">
              <q-card-section>
                <div class="text-caption text-grey-7">Исполнитель</div>
                <div class="text-h6 q-mt-sm">
                  <q-icon name="person" class="q-mr-xs" />
                  {{ employeeName(task.assignee) }}
                </div>
              </q-card-section>
            </q-card>
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-card flat bordered class="text-center">
              <q-card-section>
                <div class="text-caption text-grey-7">Срок</div>
                <div class="text-h6 q-mt-sm">
                  <q-icon name="event" class="q-mr-xs" />
                  {{ formatDate(task.dueDate) }}
                </div>
              </q-card-section>
            </q-card>
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <q-card flat bordered class="text-center">
              <q-card-section>
                <div class="text-caption text-grey-7">Создана</div>
                <div class="text-h6 q-mt-sm">
                  <q-icon name="schedule" class="q-mr-xs" />
                  {{ formatDate(task.createdAt?.split('T')[0]) }}
                </div>
              </q-card-section>
            </q-card>
          </div>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-actions align="right" class="q-gutter-sm">
        <q-btn
          flat
          color="grey-7"
          label="Назад к списку"
          icon="arrow_back"
          @click="router.push({ name: 'tasks' })"
        />

        <q-btn
          flat
          color="primary"
          label="Редактировать"
          icon="edit"
          @click="openEdit"
        />

        <q-btn
          flat
          color="negative"
          label="Удалить"
          icon="delete"
          @click="confirmDelete"
        />
      </q-card-actions>
    </q-card>

    <q-card v-else-if="!loading" flat bordered>
      <q-card-section class="text-center">
        <q-icon name="error_outline" size="64px" color="negative" class="q-mb-md" />
        <div class="text-h5">Задача не найдена</div>
        <q-btn
          class="q-mt-md"
          color="primary"
          label="Вернуться к списку"
          @click="router.push({ name: 'tasks' })"
        />
      </q-card-section>
    </q-card>
  </q-page>
</template>
<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useLocalStorage } from '../composables/useLocalStorage'
import { PASS_GRADE } from '../constants'
import StudentDialog from '../components/StudentDialog.vue'

const router = useRouter()
const $q = useQuasar()

const students = useLocalStorage('students', [
  { id: 1, name: 'Алиев Рустам', grade: 80, group: 'ИВТ-101', addedAt: '2026-09-01' },
  { id: 2, name: 'Сидорова Мария', grade: 90, group: 'ПИ-201', addedAt: '2026-09-02' },
  { id: 3, name: 'Омаров Тимур', grade: 55, group: 'ИВТ-102', addedAt: '2026-09-03' },
  { id: 4, name: 'Иванова Ольга', grade: 72, group: 'АС-301', addedAt: '2026-09-05' },
  { id: 5, name: 'Петров Алексей', grade: 45, group: 'ПИ-202', addedAt: '2026-09-07' },
  { id: 6, name: 'Кузнецова Анна', grade: 95, group: 'ИВТ-101', addedAt: '2026-09-10' }
])

const columns = [
  { name: 'name', label: 'ФИО', field: 'name', align: 'left', sortable: true },
  { name: 'group', label: 'Группа', field: 'group', align: 'center', sortable: true },
  { name: 'grade', label: 'Оценка', field: 'grade', align: 'center', sortable: true },
  {
    name: 'status',
    label: 'Статус',
    field: (row) => (row.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал'),
    align: 'center'
  },
  {
    name: 'addedAt',
    label: 'Добавлен',
    field: 'addedAt',
    align: 'center',
    sortable: true,
    format: (val) => {
      if (!val) return '—'
      const [y, m, d] = val.split('-')
      return `${d}.${m}.${y}`
    }
  },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' }
]

const pagination = ref({
  sortBy: 'grade',
  descending: true,
  page: 1,
  rowsPerPage: 5
})

const searchQuery = ref('')
const selected = ref([])

// Поиск по имени через computed
const filteredStudents = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return students.value
  return students.value.filter(s => s.name.toLowerCase().includes(query))
})

const average = computed(() => {
  if (students.value.length === 0) return 0
  const sum = students.value.reduce((acc, s) => acc + s.grade, 0)
  return Math.round(sum / students.value.length)
})

const groupStats = computed(() => {
  const stats = {}
  students.value.forEach(s => {
    if (!stats[s.group]) stats[s.group] = { total: 0, passed: 0 }
    stats[s.group].total++
    if (s.grade >= PASS_GRADE) stats[s.group].passed++
  })
  return stats
})

const dialogOpen = ref(false)
const editing = ref(null)

function openAdd() {
  editing.value = null
  dialogOpen.value = true
}

function openEdit(row) {
  editing.value = row
  dialogOpen.value = true
}

function onSave({ name, grade, group }) {
  if (editing.value) {
    editing.value.name = name
    editing.value.grade = grade
    editing.value.group = group
    $q.notify({
      type: 'positive',
      message: `Данные студента ${name} сохранены`,
      icon: 'check_circle',
      position: 'top'
    })
  } else {
    const nextId = students.value.reduce((m, s) => Math.max(m, s.id), 0) + 1
    const today = new Date().toISOString().split('T')[0]
    students.value.push({
      id: nextId,
      name,
      grade,
      group,
      addedAt: today
    })
    $q.notify({
      type: 'positive',
      message: `Студент ${name} добавлен`,
      icon: 'person_add',
      position: 'top'
    })
  }
}

function confirmDelete(row) {
  $q.dialog({
    title: 'Удаление студента',
    message: `Удалить студента «${row.name}»?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true
  }).onOk(() => {
    students.value = students.value.filter((s) => s.id !== row.id)
    selected.value = selected.value.filter((s) => s.id !== row.id)
    $q.notify({
      type: 'info',
      message: 'Студент удалён',
      icon: 'delete',
      position: 'top'
    })
  })
}

function confirmDeleteSelected() {
  const ids = selected.value.map((s) => s.id)
  $q.dialog({
    title: 'Массовое удаление',
    message: `Удалить выбранных студентов (${ids.length})?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true
  }).onOk(() => {
    students.value = students.value.filter((s) => !ids.includes(s.id))
    selected.value = []
    $q.notify({
      type: 'info',
      message: `Удалено: ${ids.length}`,
      icon: 'delete_sweep',
      position: 'top'
    })
  })
}

function quickChangeGrade(row) {
  $q.dialog({
    title: 'Изменить оценку',
    message: `Студент: ${row.name} (текущая оценка: ${row.grade})`,
    prompt: {
      model: String(row.grade),
      type: 'number',
      isValid: (val) => {
        const n = Number(val)
        return !isNaN(n) && n >= 0 && n <= 100
      }
    },
    cancel: 'Отмена',
    ok: { label: 'Изменить', color: 'warning' },
    persistent: true
  }).onOk((newGrade) => {
    const n = Number(newGrade)
    if (isNaN(n) || n < 0 || n > 100) {
      $q.notify({
        type: 'negative',
        message: 'Оценка должна быть числом от 0 до 100',
        icon: 'error',
        position: 'top'
      })
      return
    }
    row.grade = n
    $q.notify({
      type: 'positive',
      message: `Оценка изменена на ${n}`,
      icon: 'grade',
      position: 'top'
    })
  })
}

// Переход на страницу деталей студента
function openDetails(row) {
  router.push({ name: 'student-detail', params: { id: row.id } })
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
      <q-breadcrumbs-el label="Студенты" icon="school" />
    </q-breadcrumbs>

    <div class="row items-center q-mb-md">
      <div class="col">
        <div class="text-h4 text-weight-bold">
          <q-icon name="school" color="primary" size="36px" class="q-mr-sm" />
          Студенты
        </div>
        <div class="text-subtitle1 text-grey-7">
          Всего: {{ students.length }} · Сдали: {{ students.filter(s => s.grade >= PASS_GRADE).length }}
        </div>
      </div>
      <div class="col-auto q-gutter-sm">
        <q-badge color="primary" class="q-pa-sm text-subtitle1">
          Средний балл: {{ average }}
        </q-badge>
      </div>
    </div>

    <div class="row q-gutter-sm q-mb-md">
      <div v-for="(stats, group) in groupStats" :key="group" class="col-12 col-sm-6 col-md-2">
        <q-card flat bordered class="text-center">
          <q-card-section class="q-pa-sm">
            <div class="text-caption text-grey-7">{{ group }}</div>
            <div class="text-h6 text-primary q-mb-none">{{ stats.passed }}/{{ stats.total }}</div>
            <q-linear-progress
              :value="stats.passed / stats.total"
              color="positive"
              size="6px"
              class="q-mt-xs"
            />
          </q-card-section>
        </q-card>
      </div>
    </div>

    <q-card flat bordered>
      <q-table
        :rows="filteredStudents"
        :columns="columns"
        row-key="id"
        v-model:pagination="pagination"
        :rows-per-page-options="[5, 10, 20, 0]"
        selection="multiple"
        v-model:selected="selected"
        no-data-label="Студентов не найдено"
        flat
        :grid="$q.screen.lt.md"
      >
        <template #top-right>
          <q-btn
            v-if="selected.length"
            color="negative"
            flat
            icon="delete_sweep"
            :label="`Удалить (${selected.length})`"
            class="q-mr-sm"
            @click="confirmDeleteSelected"
          />
          <q-input
            v-model="searchQuery"
            dense
            outlined
            debounce="300"
            placeholder="Поиск по имени..."
            class="q-mr-sm"
            style="width: 200px"
          >
            <template #append>
              <q-icon name="search" />
            </template>
          </q-input>
          <q-btn color="primary" icon="person_add" label="Добавить" @click="openAdd" />
        </template>

        <template #body-cell-name="props">
          <q-td :props="props">
            <div class="row items-center q-gutter-sm">
              <q-avatar
                :color="props.row.grade >= PASS_GRADE ? 'positive' : 'negative'"
                text-color="white"
                size="32px"
              >
                {{ props.row.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() }}
              </q-avatar>
              <span class="text-weight-medium">{{ props.row.name }}</span>
            </div>
          </q-td>
        </template>

        <template #body-cell-grade="props">
          <q-td :props="props">
            <q-badge
              :color="props.row.grade >= PASS_GRADE ? 'positive' : 'negative'"
              class="q-pa-sm text-subtitle2"
            >
              <q-icon name="grade" size="14px" class="q-mr-xs" />
              {{ props.row.grade }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-status="props">
          <q-td :props="props">
            <q-chip
              :color="props.row.grade >= PASS_GRADE ? 'positive' : 'negative'"
              text-color="white"
              dense
              size="sm"
              :icon="props.row.grade >= PASS_GRADE ? 'check_circle' : 'cancel'"
            >
              {{ props.row.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал' }}
            </q-chip>
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props">
            <q-btn
              flat
              round
              dense
              color="info"
              icon="visibility"
              @click="openDetails(props.row)"
            >
              <q-tooltip>Подробнее</q-tooltip>
            </q-btn>
            <q-btn
              flat
              round
              dense
              color="primary"
              icon="edit"
              @click="openEdit(props.row)"
            >
              <q-tooltip>Редактировать</q-tooltip>
            </q-btn>
            <q-btn
              flat
              round
              dense
              color="warning"
              icon="grade"
              @click="quickChangeGrade(props.row)"
            >
              <q-tooltip>Изменить оценку</q-tooltip>
            </q-btn>
            <q-btn
              flat
              round
              dense
              color="negative"
              icon="delete"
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
                <div class="row items-center">
                  <div class="col">
                    <div class="text-subtitle1 text-weight-medium">
                      {{ props.row.name }}
                    </div>
                    <div class="text-caption text-grey-7">
                      {{ props.row.group }} · Добавлен: {{ formatDate(props.row.addedAt) }}
                    </div>
                  </div>
                  <q-badge
                    :color="props.row.grade >= PASS_GRADE ? 'positive' : 'negative'"
                    class="q-pa-sm text-h6"
                  >
                    {{ props.row.grade }}
                  </q-badge>
                </div>
              </q-card-section>
              <q-card-actions align="right">
                <q-btn flat dense color="info" label="Подробнее" @click="openDetails(props.row)" />
                <q-btn flat dense color="primary" label="Изменить" @click="openEdit(props.row)" />
                <q-btn flat dense color="warning" label="Оценка" @click="quickChangeGrade(props.row)" />
                <q-btn flat dense color="negative" label="Удалить" @click="confirmDelete(props.row)" />
              </q-card-actions>
            </q-card>
          </div>
        </template>
      </q-table>
    </q-card>

    <StudentDialog
      v-model="dialogOpen"
      :student="editing"
      @save="onSave"
    />
  </q-page>
</template>
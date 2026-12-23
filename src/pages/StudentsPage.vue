<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useLocalStorage } from '../composables/useLocalStorage'
import { PASS_GRADE } from '../constants'
import StudentDialog from '../components/StudentDialog.vue'

const $q = useQuasar()

// ===== ДАННЫЕ =====
const students = useLocalStorage('students', [
  { id: 1, name: 'Алиев Рустам', grade: 80, group: 'ИВТ-101', addedAt: '2026-09-01' },
  { id: 2, name: 'Сидорова Мария', grade: 90, group: 'ПИ-201', addedAt: '2026-09-02' },
  { id: 3, name: 'Омаров Тимур', grade: 55, group: 'ИВТ-102', addedAt: '2026-09-03' },
  { id: 4, name: 'Иванова Ольга', grade: 72, group: 'АС-301', addedAt: '2026-09-05' },
  { id: 5, name: 'Петров Алексей', grade: 45, group: 'ПИ-202', addedAt: '2026-09-07' },
  { id: 6, name: 'Кузнецова Анна', grade: 95, group: 'ИВТ-101', addedAt: '2026-09-10' }
])

// ===== КОЛОНКИ ТАБЛИЦЫ (Упражнение 1: добавлены Группа и Добавлен) =====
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

// ===== ПОИСК И ПАГИНАЦИЯ (Упражнение 1: сортировка по оценке) =====
const filter = ref('')
const selected = ref([])
const pagination = ref({
  sortBy: 'grade',      // Сортировка по оценке
  descending: true,     // По убыванию
  page: 1,
  rowsPerPage: 5
})

// ===== ВЫЧИСЛЯЕМЫЕ ЗНАЧЕНИЯ =====
const average = computed(() => {
  if (students.value.length === 0) return 0
  const sum = students.value.reduce((acc, s) => acc + s.grade, 0)
  return Math.round(sum / students.value.length)
})

// ===== ДИАЛОГ =====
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
    $q.notify({ type: 'positive', message: 'Данные сохранены', icon: 'check_circle' })
  } else {
    const nextId = students.value.reduce((m, s) => Math.max(m, s.id), 0) + 1
    const today = new Date().toISOString().split('T')[0]
    students.value.push({ id: nextId, name, grade, group, addedAt: today })
    $q.notify({ type: 'positive', message: `Студент ${name} добавлен`, icon: 'person_add' })
  }
}

// ===== УДАЛЕНИЕ =====
function confirmDelete(row) {
  $q.dialog({
    title: 'Удаление',
    message: `Удалить студента ${row.name}?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true
  }).onOk(() => {
    students.value = students.value.filter((s) => s.id !== row.id)
    selected.value = selected.value.filter((s) => s.id !== row.id)
    $q.notify({ type: 'info', message: 'Студент удалён', icon: 'delete' })
  })
}

function confirmDeleteSelected() {
  const ids = selected.value.map((s) => s.id)
  $q.dialog({
    title: 'Удаление',
    message: `Удалить выбранных студентов (${ids.length})?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true
  }).onOk(() => {
    students.value = students.value.filter((s) => !ids.includes(s.id))
    selected.value = []
    $q.notify({ type: 'info', message: `Удалено: ${ids.length}`, icon: 'delete_sweep' })
  })
}

// ===== УПРАЖНЕНИЕ 2: Быстрое изменение оценки =====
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
        icon: 'error'
      })
      return
    }
    row.grade = n
    $q.notify({
      type: 'positive',
      message: `Оценка изменена на ${n}`,
      icon: 'grade'
    })
  })
}
</script>

<template>
  <q-page padding>
    <!-- Шапка со статистикой -->
    <div class="row items-center q-mb-md">
      <div class="text-h5">
        <q-icon name="school" color="primary" class="q-mr-sm" />
        Студенты
      </div>
      <q-space />
      <q-badge color="primary" class="q-pa-sm text-subtitle1">
        Средний балл: {{ average }}
      </q-badge>
    </div>

    <!-- Таблица -->
    <q-table
      title="Список студентов"
      :rows="students"
      :columns="columns"
      row-key="id"
      :filter="filter"
      v-model:pagination="pagination"
      :rows-per-page-options="[5, 10, 20, 0]"
      selection="multiple"
      v-model:selected="selected"
      no-data-label="Студентов нет"
      flat
      bordered
    >
      <!-- Верхняя панель: кнопки и поиск -->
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
          v-model="filter"
          dense
          outlined
          debounce="300"
          placeholder="Поиск"
          class="q-mr-sm"
          style="width: 200px"
        >
          <template #append>
            <q-icon name="search" />
          </template>
        </q-input>
        <q-btn color="primary" icon="add" label="Добавить" @click="openAdd" />
      </template>

      <!-- Слот: Оценка -->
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

      <!-- Слот: Статус -->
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

      <!-- Слот: Действия (Упражнение 2: добавлена кнопка изменения оценки) -->
      <template #body-cell-actions="props">
        <q-td :props="props">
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
    </q-table>

    <!-- Диалог добавления/редактирования -->
    <StudentDialog
      v-model="dialogOpen"
      :student="editing"
      @save="onSave"
    />
  </q-page>
</template>
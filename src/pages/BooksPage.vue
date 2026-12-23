<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useLocalStorage } from '../composables/useLocalStorage'
import BookDialog from '../components/BookDialog.vue'

const $q = useQuasar()

// ===== ДАННЫЕ =====
const books = useLocalStorage('books', [
  { id: 1, title: 'Война и мир', genre: 'Роман', pages: 1225, read: true },
  { id: 2, title: 'Преступление и наказание', genre: 'Роман', pages: 672, read: true },
  { id: 3, title: 'Гарри Поттер', genre: 'Фантастика', pages: 432, read: false },
  { id: 4, title: 'Шерлок Холмс', genre: 'Детектив', pages: 512, read: true },
  { id: 5, title: 'Краткая история времени', genre: 'Научная литература', pages: 256, read: false }
])

// ===== КОЛОНКИ =====
const columns = [
  { name: 'title', label: 'Название', field: 'title', align: 'left', sortable: true },
  { name: 'genre', label: 'Жанр', field: 'genre', align: 'center', sortable: true },
  { name: 'pages', label: 'Страниц', field: 'pages', align: 'center', sortable: true },
  { name: 'read', label: 'Прочитана', field: 'read', align: 'center' },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' }
]

// ===== ПОИСК И ПАГИНАЦИЯ =====
const filter = ref('')
const selected = ref([])
const pagination = ref({
  sortBy: 'title',
  descending: false,
  page: 1,
  rowsPerPage: 5
})

// ===== СТАТИСТИКА =====
const stats = computed(() => {
  const total = books.value.length
  const read = books.value.filter(b => b.read).length
  const unread = total - read
  const totalPages = books.value.reduce((acc, b) => acc + b.pages, 0)
  return { total, read, unread, totalPages }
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

function onSave({ title, genre, pages, read }) {
  if (editing.value) {
    editing.value.title = title
    editing.value.genre = genre
    editing.value.pages = pages
    editing.value.read = read
    $q.notify({ type: 'positive', message: 'Книга обновлена', icon: 'check_circle' })
  } else {
    const nextId = books.value.reduce((m, b) => Math.max(m, b.id), 0) + 1
    books.value.push({ id: nextId, title, genre, pages, read })
    $q.notify({ type: 'positive', message: `Книга "${title}" добавлена`, icon: 'menu_book' })
  }
}

// ===== ПЕРЕКЛЮЧЕНИЕ СТАТУСА ЧТЕНИЯ =====
function toggleRead(row) {
  row.read = !row.read
  $q.notify({
    type: 'info',
    message: row.read ? 'Отмечена как прочитанная' : 'Отмечена как непрочитанная',
    icon: row.read ? 'check_circle' : 'radio_button_unchecked'
  })
}

// ===== УДАЛЕНИЕ =====
function confirmDelete(row) {
  $q.dialog({
    title: 'Удаление книги',
    message: `Удалить книгу "${row.title}"?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true
  }).onOk(() => {
    books.value = books.value.filter((b) => b.id !== row.id)
    selected.value = selected.value.filter((b) => b.id !== row.id)
    $q.notify({ type: 'info', message: 'Книга удалена', icon: 'delete' })
  })
}

function confirmDeleteSelected() {
  const ids = selected.value.map((b) => b.id)
  $q.dialog({
    title: 'Удаление',
    message: `Удалить выбранные книги (${ids.length})?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true
  }).onOk(() => {
    books.value = books.value.filter((b) => !ids.includes(b.id))
    selected.value = []
    $q.notify({ type: 'info', message: `Удалено: ${ids.length}`, icon: 'delete_sweep' })
  })
}
</script>

<template>
  <q-page padding>
    <!-- Шапка со статистикой -->
    <div class="row items-center q-mb-md">
      <div class="text-h5">
        <q-icon name="menu_book" color="secondary" class="q-mr-sm" />
        Каталог книг
      </div>
      <q-space />
      <div class="q-gutter-sm">
        <q-badge color="secondary" class="q-pa-sm">
          Всего: {{ stats.total }}
        </q-badge>
        <q-badge color="positive" class="q-pa-sm">
          Прочитано: {{ stats.read }}
        </q-badge>
        <q-badge color="negative" class="q-pa-sm">
          Не прочитано: {{ stats.unread }}
        </q-badge>
        <q-badge color="info" class="q-pa-sm">
          Страниц: {{ stats.totalPages }}
        </q-badge>
      </div>
    </div>

    <!-- Таблица -->
    <q-table
      title="Список книг"
      :rows="books"
      :columns="columns"
      row-key="id"
      :filter="filter"
      v-model:pagination="pagination"
      :rows-per-page-options="[5, 10, 20, 0]"
      selection="multiple"
      v-model:selected="selected"
      no-data-label="Книг нет"
      flat
      bordered
    >
      <!-- Верхняя панель -->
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
        <q-btn color="secondary" icon="add" label="Добавить" @click="openAdd" />
      </template>

      <!-- Слот: Страницы -->
      <template #body-cell-pages="props">
        <q-td :props="props">
          <q-badge color="info" class="q-pa-sm">
            <q-icon name="description" size="14px" class="q-mr-xs" />
            {{ props.row.pages }}
          </q-badge>
        </q-td>
      </template>

      <!-- Слот: Прочитана (флажок прямо в таблице) -->
      <template #body-cell-read="props">
        <q-td :props="props">
          <q-checkbox
            v-model="props.row.read"
            color="positive"
            @update:model-value="toggleRead(props.row)"
          />
        </q-td>
      </template>

      <!-- Слот: Действия -->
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
    <BookDialog
      v-model="dialogOpen"
      :book="editing"
      @save="onSave"
    />
  </q-page>
</template>
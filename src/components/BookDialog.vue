<script setup>
import { reactive, watch } from 'vue'
import { BOOK_GENRES } from '../constants'

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  book: { type: Object, default: null }
})

const emit = defineEmits(['save'])

const form = reactive({
  title: '',
  genre: '',
  pages: '',
  read: false
})

watch(show, (isOpen) => {
  if (!isOpen) return
  
  if (props.book) {
    form.title = props.book.title
    form.genre = props.book.genre
    form.pages = String(props.book.pages)
    form.read = props.book.read
  } else {
    form.title = ''
    form.genre = BOOK_GENRES[0]
    form.pages = ''
    form.read = false
  }
})

const titleRules = [
  (val) => (val && val.trim().length >= 2) || 'Минимум 2 символа'
]

const pagesRules = [
  (val) => (val !== '' && val !== null) || 'Введите количество страниц',
  (val) => {
    const n = Number(val)
    return (!isNaN(n) && n > 0 && n <= 10000) || 'Страниц от 1 до 10000'
  }
]

function onSubmit() {
  emit('save', {
    title: form.title.trim(),
    genre: form.genre,
    pages: Number(form.pages),
    read: form.read
  })
  show.value = false
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card style="min-width: 400px">
      <q-card-section class="bg-secondary text-white">
        <div class="text-h6">
          <q-icon name="menu_book" class="q-mr-sm" />
          {{ book ? 'Редактирование книги' : 'Новая книга' }}
        </div>
      </q-card-section>

      <q-form @submit="onSubmit">
        <q-card-section class="q-gutter-md">
          <q-input
            v-model="form.title"
            label="Название книги"
            outlined
            autofocus
            :rules="titleRules"
          >
            <template #prepend>
              <q-icon name="title" />
            </template>
          </q-input>

          <q-select
            v-model="form.genre"
            label="Жанр"
            outlined
            :options="BOOK_GENRES"
          >
            <template #prepend>
              <q-icon name="category" />
            </template>
          </q-select>

          <q-input
            v-model="form.pages"
            label="Количество страниц"
            type="number"
            outlined
            :rules="pagesRules"
          >
            <template #prepend>
              <q-icon name="description" />
            </template>
          </q-input>

          <q-toggle
            v-model="form.read"
            label="Прочитана"
            color="positive"
          >
            <template #prepend>
              <q-icon name="check_circle" />
            </template>
          </q-toggle>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Отмена" color="grey-7" v-close-popup />
          <q-btn color="secondary" label="Сохранить" type="submit" icon="save" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>
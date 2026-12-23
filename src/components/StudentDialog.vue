<script setup>
import { reactive, watch } from 'vue'

// v-model для управления видимостью диалога
const show = defineModel({ type: Boolean, default: false })

// Пропс: студент для редактирования (null = новый студент)
const props = defineProps({
  student: { type: Object, default: null }
})

// Событие сохранения
const emit = defineEmits(['save'])

// Форма
const form = reactive({
  name: '',
  grade: '',
  group: ''
})

// Опции групп
const groupOptions = ['ИВТ-101', 'ИВТ-102', 'ПИ-201', 'ПИ-202', 'АС-301']

// Заполняем форму при открытии диалога
watch(show, (isOpen) => {
  if (!isOpen) return
  
  if (props.student) {
    // Режим редактирования
    form.name = props.student.name
    form.grade = String(props.student.grade)
    form.group = props.student.group
  } else {
    // Режим создания
    form.name = ''
    form.grade = ''
    form.group = groupOptions[0]
  }
})

// Правила валидации
const nameRules = [
  (val) => (val && val.trim().length >= 2) || 'Минимум 2 символа'
]

const gradeRules = [
  (val) => (val !== '' && val !== null) || 'Введите оценку',
  (val) => {
    const n = Number(val)
    return (!isNaN(n) && n >= 0 && n <= 100) || 'Оценка от 0 до 100'
  }
]

// Отправка формы
function onSubmit() {
  emit('save', {
    name: form.name.trim(),
    grade: Number(form.grade),
    group: form.group
  })
  show.value = false
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card style="min-width: 380px">
      <q-card-section class="bg-primary text-white">
        <div class="text-h6">
          <q-icon name="school" class="q-mr-sm" />
          {{ student ? 'Редактирование студента' : 'Новый студент' }}
        </div>
      </q-card-section>

      <q-form @submit="onSubmit">
        <q-card-section class="q-gutter-md">
          <q-input
            v-model="form.name"
            label="ФИО студента"
            outlined
            autofocus
            :rules="nameRules"
          >
            <template #prepend>
              <q-icon name="person" />
            </template>
          </q-input>

          <q-input
            v-model="form.grade"
            label="Оценка (0-100)"
            type="number"
            outlined
            :rules="gradeRules"
          >
            <template #prepend>
              <q-icon name="grade" />
            </template>
          </q-input>

          <q-select
            v-model="form.group"
            label="Группа"
            outlined
            :options="groupOptions"
          >
            <template #prepend>
              <q-icon name="groups" />
            </template>
          </q-select>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Отмена" color="grey-7" v-close-popup />
          <q-btn color="primary" label="Сохранить" type="submit" icon="save" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>
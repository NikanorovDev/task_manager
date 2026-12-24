<script setup>
import { reactive, watch, computed, ref } from 'vue'

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  task: { type: Object, default: null },
  saving: { type: Boolean, default: false },
  employees: { type: Array, default: () => [] }
})

const emit = defineEmits(['save'])

const formRef = ref(null)

const form = reactive({
  title: '',
  description: '',
  assignee: '',
  priority: 'medium',
  status: 'open',
  dueDate: '',
  category: ''
})

const isEdit = computed(() => !!props.task?.id)

const employeeOptions = computed(() =>
  props.employees.map(e => ({ label: e.name, value: e.id }))
)

const priorityOptions = [
  { label: 'Низкий', value: 'low' },
  { label: 'Средний', value: 'medium' },
  { label: 'Высокий', value: 'high' },
  { label: 'Критический', value: 'critical' }
]

const statusOptions = [
  { label: 'Открыта', value: 'open' },
  { label: 'В работе', value: 'in_progress' },
  { label: 'Выполнена', value: 'done' },
  { label: 'Закрыта', value: 'closed' }
]

const categoryOptions = [
  { label: 'Разработка', value: 'dev' },
  { label: 'Backend', value: 'backend' },
  { label: 'DevOps', value: 'devops' },
  { label: 'Дизайн', value: 'design' },
  { label: 'Баг', value: 'bug' },
  { label: 'Документация', value: 'docs' }
]


const dueDateRules = computed(() => [
  (val) => !!val || 'Укажите срок',
  (val) => {
    if (form.priority !== 'critical') return true
    if (!val) return false
    const diff = (new Date(val) - new Date()) / (1000 * 60 * 60 * 24)
    return diff <= 3 || 'Для критических задач срок не более 3 дней'
  }
])

watch(show, (isOpen) => {
  if (!isOpen) return
  if (props.task) {
    Object.assign(form, props.task)
  } else {
    Object.assign(form, {
      title: '',
      description: '',
      assignee: '',
      priority: 'medium',
      status: 'open',
      dueDate: '',
      category: ''
    })
  }
})

async function onSubmit() {
  const valid = await formRef.value?.validate()
  if (!valid) return

  emit('save', {
    title: form.title,
    description: form.description,
    assignee: Number(form.assignee),  
    priority: form.priority,
    status: form.status,
    dueDate: form.dueDate,
    category: form.category
  })
}
</script>

<template>
  <q-dialog v-model="show" persistent maximized>
    <q-card>
      <q-bar class="bg-primary text-white">
        <q-toolbar-title>
          <q-icon name="add_task" class="q-mr-sm" />
          {{ isEdit ? 'Редактирование задачи' : 'Новая задача' }}
        </q-toolbar-title>
        <q-btn flat round dense icon="close" v-close-popup />
      </q-bar>

      <q-card-section class="q-pa-lg">
        <q-form ref="formRef" @submit.prevent="onSubmit" class="q-gutter-md">
          <q-input
            v-model="form.title"
            label="Название *"
            outlined
            :rules="[v => !!v && v.trim().length >= 3 || 'Минимум 3 символа']"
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
            :rules="[v => !!v || 'Выберите исполнителя']"
          />

          <div class="row q-gutter-md">
            <div class="col-12 col-sm-6">
              <q-select
                v-model="form.priority"
                label="Приоритет *"
                outlined
                emit-value
                map-options
                :options="priorityOptions"
                :rules="[v => !!v || 'Выберите приоритет']"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-select
                v-model="form.status"
                label="Статус *"
                outlined
                emit-value
                map-options
                :options="statusOptions"
                :rules="[v => !!v || 'Выберите статус']"
              />
            </div>
          </div>

          <q-input
            v-model="form.dueDate"
            label="Срок выполнения *"
            outlined
            :rules="dueDateRules"
          >
            <template #append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="form.dueDate" mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Закрыть" color="primary" flat />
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
            color="primary"
            :rules="[v => !!v || 'Выберите категорию']"
          />

          <div class="row justify-end q-gutter-sm q-mt-md">
            <q-btn flat label="Отмена" color="grey-7" v-close-popup :disable="saving" />
            <q-btn
              type="submit"
              :label="isEdit ? 'Сохранить' : 'Создать'"
              color="primary"
              icon="save"
              :loading="saving"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
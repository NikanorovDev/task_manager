<script setup>
import { reactive, watch, computed, ref } from 'vue'

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  student: { type: Object, default: null },
  saving: { type: Boolean, default: false }
})

const emit = defineEmits(['save'])

const step = ref(1)
const formRef = ref(null)

const form = reactive({
  name: '',
  grade: '',
  group: '',
  onLeave: false,
  leaveEndDate: ''
})

const groupOptions = ['ИВТ-101', 'ИВТ-102', 'ПИ-201', 'ПИ-202', 'АС-301']

watch(show, (isOpen) => {
  if (!isOpen) {
    step.value = 1  // Сбрасываем на первый шаг при закрытии
    return
  }
  if (props.student) {
    form.name = props.student.name
    form.grade = String(props.student.grade)
    form.group = props.student.group
    form.onLeave = props.student.onLeave || false
    form.leaveEndDate = props.student.leaveEndDate || ''
  } else {
    form.name = ''
    form.grade = ''
    form.group = groupOptions[0]
    form.onLeave = false
    form.leaveEndDate = ''
  }
})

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

const leaveDateRules = computed(() => [
  (val) => {
    if (!form.onLeave) return true
    return (val && val.length > 0) || 'Укажите дату окончания отпуска'
  },
  (val) => {
    if (!form.onLeave) return true
    if (!val) return true
    const endDate = new Date(val)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return endDate >= today || 'Дата должна быть в будущем'
  }
])

// Переход на следующий шаг с валидацией
async function nextStep() {
  if (step.value === 1) {
    const valid = await formRef.value?.validate()
    if (valid) step.value = 2
  }
}

function prevStep() {
  step.value = 1
}

function onSubmit() {
  emit('save', {
    name: form.name.trim(),
    grade: Number(form.grade),
    group: form.group,
    onLeave: form.onLeave,
    leaveEndDate: form.onLeave ? form.leaveEndDate : null
  })
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card style="min-width: 450px; max-width: 600px">
      <q-card-section class="bg-primary text-white">
        <div class="text-h6">
          <q-icon name="school" class="q-mr-sm" />
          {{ student ? 'Редактирование студента' : 'Новый студент' }}
        </div>
      </q-card-section>

      <q-card-section>
        <q-stepper
          v-model="step"
          header-nav
          ref="stepper"
          color="primary"
          animated
          class="bg-grey-1"
        >
          <!-- Шаг 1: Личные данные -->
          <q-step
            :name="1"
            title="Личные данные"
            icon="person"
            :done="step > 1"
          >
            <q-form ref="formRef" class="q-gutter-md">
              <q-input
                v-model="form.name"
                label="ФИО студента"
                outlined
                autofocus
                :rules="nameRules"
              >
                <template #prepend><q-icon name="person" /></template>
              </q-input>

              <q-select
                v-model="form.group"
                label="Группа"
                outlined
                :options="groupOptions"
                :rules="[v => !!v || 'Выберите группу']"
              >
                <template #prepend><q-icon name="groups" /></template>
              </q-select>
            </q-form>

            <div class="row justify-end q-mt-md">
              <q-btn
                label="Далее"
                color="primary"
                icon-right="arrow_forward"
                @click="nextStep"
              />
            </div>
          </q-step>

          <!-- Шаг 2: Учебная информация -->
          <q-step
            :name="2"
            title="Учеба"
            icon="school"
            :done="step > 2"
          >
            <q-form @submit.prevent="onSubmit" class="q-gutter-md">
              <q-input
                v-model="form.grade"
                label="Оценка (0-100)"
                type="number"
                outlined
                :rules="gradeRules"
              >
                <template #prepend><q-icon name="grade" /></template>
              </q-input>

              <q-toggle
                v-model="form.onLeave"
                label="Академический отпуск"
                color="warning"
              >
                <template #prepend><q-icon name="pause_circle" /></template>
              </q-toggle>

              <q-input
                v-if="form.onLeave"
                v-model="form.leaveEndDate"
                label="Дата окончания отпуска *"
                outlined
                :rules="leaveDateRules"
              >
                <template #prepend><q-icon name="event" /></template>
                <template #append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                      <q-date v-model="form.leaveEndDate" mask="YYYY-MM-DD">
                        <div class="row items-center justify-end">
                          <q-btn v-close-popup label="Закрыть" color="primary" flat />
                        </div>
                      </q-date>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>

              <q-banner v-if="form.onLeave" class="bg-warning text-black rounded">
                <q-icon name="info" class="q-mr-sm" />
                Студент в отпуске до {{ form.leaveEndDate || '...' }}
              </q-banner>
            </q-form>

            <div class="row justify-between q-mt-md">
              <q-btn
                flat
                label="Назад"
                color="grey-7"
                icon="arrow_back"
                @click="prevStep"
              />
              <q-btn
                label="Сохранить"
                color="primary"
                icon="save"
                type="submit"
                :loading="saving"
                @click="onSubmit"
              />
            </div>
          </q-step>
        </q-stepper>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Отмена" color="grey-7" v-close-popup :disable="saving" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
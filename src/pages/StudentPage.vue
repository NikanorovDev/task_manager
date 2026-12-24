<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useStudentsStore } from '../stores/students-store'
import { PASS_GRADE } from '../constants'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const store = useStudentsStore()

const studentId = computed(() => Number(route.params.id))

const student = ref(null)
const loading = ref(false)
const error = ref(null)
const boosting = ref(false)

const status = computed(() => {
  if (!student.value) return null
  return student.value.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал'
})

const statusColor = computed(() => {
  return student.value?.grade >= PASS_GRADE ? 'positive' : 'negative'
})

const currentIndex = computed(() => {
  if (!student.value) return -1
  return store.students.findIndex(s => s.id === studentId.value)
})

const prevStudent = computed(() => {
  if (currentIndex.value <= 0) return null
  return store.students[currentIndex.value - 1]
})

const nextStudent = computed(() => {
  if (currentIndex.value === -1 || currentIndex.value >= store.students.length - 1) return null
  return store.students[currentIndex.value + 1]
})

const redirectTimer = ref(null)

async function loadStudent() {
  loading.value = true
  error.value = null
  try {
    
    student.value = store.getStudentById(studentId.value)
    
    if (!student.value) {
      error.value = `Студент с ID ${studentId.value} не найден`
    }
  } catch (e) {
    error.value = e.message || 'Не удалось загрузить студента'
    student.value = null
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadStudent()

  if (!student.value && !error.value) {
    redirectTimer.value = setTimeout(() => {
      $q.notify({
        type: 'negative',
        message: `Студент с ID ${studentId.value} не найден`,
        icon: 'error',
        position: 'top'
      })
      router.push('/students')
    }, 3000)
  }
})

onBeforeUnmount(() => {
  if (redirectTimer.value) {
    clearTimeout(redirectTimer.value)
  }
})

function goBack() {
  router.push('/students')
}

function goToPrev() {
  if (prevStudent.value) {
    router.push({ name: 'student-detail', params: { id: prevStudent.value.id } })
  }
}

function goToNext() {
  if (nextStudent.value) {
    router.push({ name: 'student-detail', params: { id: nextStudent.value.id } })
  }
}

async function handleBoostGrade() {
  if (!student.value) return
  if (student.value.grade >= 100) {
    $q.notify({
      type: 'warning',
      message: 'Максимальная оценка уже достигнута (100)',
      icon: 'warning',
      position: 'top'
    })
    return
  }

  boosting.value = true
  try {
    const oldGrade = student.value.grade
    await store.boostGrade(student.value.id)
    student.value = store.getStudentById(studentId.value)
    $q.notify({
      type: 'positive',
      message: `Оценка повышена на 5: ${oldGrade} → ${student.value.grade}`,
      icon: 'trending_up',
      position: 'top'
    })
  } catch (e) {
    $q.notify({
      type: 'negative',
      message: 'Ошибка: ' + (e.message || 'не удалось повысить оценку'),
      icon: 'error',
      position: 'top'
    })
  } finally {
    boosting.value = false
  }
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
      <q-breadcrumbs-el label="Студенты" :to="{ name: 'students' }" icon="school" />
      <q-breadcrumbs-el label="Детали" icon="person" />
    </q-breadcrumbs>

    <q-inner-loading :showing="loading">
      <q-spinner-gears size="50px" color="primary" />
    </q-inner-loading>

    <q-banner v-if="error && !loading" class="bg-negative text-white q-mb-md" rounded>
      <template #avatar>
        <q-icon name="error" size="24px" />
      </template>
      {{ error }}
      <template #action>
        <q-btn flat color="white" label="Повторить" icon="refresh" @click="loadStudent" />
      </template>
    </q-banner>

    <q-card v-if="!student && !loading && !error" flat bordered class="bg-negative text-white">
      <q-card-section class="text-center">
        <q-icon name="error_outline" size="64px" class="q-mb-md" />
        <div class="text-h5">Студент не найден</div>
        <div class="text-subtitle1 q-mt-sm">
          ID: {{ studentId }} не существует в базе данных
        </div>
        <div class="text-caption q-mt-md">
          Автоматический переход к списку через 3 секунды...
        </div>
        <q-btn
          flat
          color="white"
          label="Вернуться сейчас"
          icon="arrow_back"
          @click="goBack"
          class="q-mt-md"
        />
      </q-card-section>
    </q-card>

    <q-card v-if="student" flat bordered>
      <q-card-section class="bg-primary text-white">
        <div class="row items-center">
          <div class="col">
            <div class="text-h4 text-weight-bold">
              <q-icon name="person" class="q-mr-sm" />
              {{ student.name }}
            </div>
            <div class="text-subtitle1">
              Группа: {{ student.group }}
            </div>
          </div>
          <div class="col-auto">
            <q-avatar
              :color="statusColor"
              text-color="white"
              size="80px"
              class="text-h4"
            >
              {{ student.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() }}
            </q-avatar>
          </div>
        </div>
      </q-card-section>

      <q-card-section>
        <div class="row q-gutter-lg">
          <div class="col-12 col-sm-4">
            <q-card flat bordered class="text-center">
              <q-card-section>
                <div class="text-caption text-grey-7">Оценка</div>
                <div class="text-h3" :class="`text-${statusColor}`">
                  {{ student.grade }}
                </div>
              </q-card-section>
            </q-card>
          </div>

          <div class="col-12 col-sm-4">
            <q-card flat bordered class="text-center">
              <q-card-section>
                <div class="text-caption text-grey-7">Статус</div>
                <q-chip
                  :color="statusColor"
                  text-color="white"
                  size="lg"
                  class="q-mt-sm"
                >
                  <q-icon :name="status === 'Сдал' ? 'check_circle' : 'cancel'" class="q-mr-xs" />
                  {{ status }}
                </q-chip>
              </q-card-section>
            </q-card>
          </div>

          <div class="col-12 col-sm-4">
            <q-card flat bordered class="text-center">
              <q-card-section>
                <div class="text-caption text-grey-7">Добавлен</div>
                <div class="text-h6 q-mt-sm">
                  {{ formatDate(student.addedAt) }}
                </div>
              </q-card-section>
            </q-card>
          </div>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-actions align="center" class="q-gutter-sm">
        <q-btn
          flat
          color="grey-7"
          label="Назад к списку"
          icon="arrow_back"
          @click="goBack"
        />

        <q-btn
          flat
          color="warning"
          label="Повысить на 5"
          icon="trending_up"
          :disable="student.grade >= 100"
          :loading="boosting"
          @click="handleBoostGrade"
        >
          <q-tooltip v-if="student.grade >= 100">
            Максимальная оценка достигнута
          </q-tooltip>
        </q-btn>

        <q-btn
          flat
          color="primary"
          label="Предыдущий"
          icon="chevron_left"
          :disable="!prevStudent"
          @click="goToPrev"
        />

        <q-btn
          flat
          color="primary"
          label="Следующий"
          icon-right="chevron_right"
          :disable="!nextStudent"
          @click="goToNext"
        />
      </q-card-actions>
    </q-card>
  </q-page>
</template>
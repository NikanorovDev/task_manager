<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function goHome() {
  router.push({ name: 'dashboard' })
}
</script>

<template>
  <q-page padding>
    <q-breadcrumbs class="q-mb-md" active-color="primary">
      <q-breadcrumbs-el label="Главная" :to="{ name: 'dashboard' }" icon="home" />
      <q-breadcrumbs-el label="О проекте" icon="info" />
    </q-breadcrumbs>

    <q-card flat bordered class="q-mb-md">
      <q-card-section class="bg-primary text-white">
        <div class="text-h4 text-weight-bold">
          <q-icon name="info" class="q-mr-sm" />
          О проекте
        </div>
      </q-card-section>

      <q-card-section>
        <div class="text-h6 q-mb-md">Task Tracker — Система управления задачами и студентами</div>

        <div class="text-body1 q-mb-lg">
          <p>
            Это учебное приложение, разработанное в рамках курса веб-программирования.
            Проект демонстрирует возможности современного стека технологий для создания
            интерактивных веб-приложений.
          </p>

          <p>
            Приложение включает два основных модуля: управление задачами и учёт студентов.
            Каждый модуль реализует полный цикл CRUD-операций (создание, чтение, обновление, удаление)
            с использованием современных подходов к разработке.
          </p>
        </div>

        <div class="row q-gutter-md">
          <div class="col-12 col-md-6">
            <q-card flat bordered>
              <q-card-section>
                <div class="text-h6 text-primary q-mb-sm">
                  <q-icon name="task_alt" class="q-mr-sm" />
                  Модуль задач
                </div>
                <ul class="q-pl-md">
                  <li>Создание и редактирование задач</li>
                  <li>Фильтрация по статусу и приоритету</li>
                  <li>Пошаговое создание через stepper</li>
                  <li>Массовые операции</li>
                  <li>Адаптивная вёрстка</li>
                </ul>
              </q-card-section>
            </q-card>
          </div>

          <div class="col-12 col-md-6">
            <q-card flat bordered>
              <q-card-section>
                <div class="text-h6 text-secondary q-mb-sm">
                  <q-icon name="school" class="q-mr-sm" />
                  Модуль студентов
                </div>
                <ul class="q-pl-md">
                  <li>Учёт успеваемости</li>
                  <li>Группировка по группам</li>
                  <li>Статистика и средний балл</li>
                  <li>Сохранение в localStorage</li>
                  <li>Детальные страницы</li>
                </ul>
              </q-card-section>
            </q-card>
          </div>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-section>
        <div class="text-h6 q-mb-md">Используемые технологии</div>
        <div class="row q-gutter-sm">
          <q-chip color="primary" text-color="white" icon="code">Vue 3</q-chip>
          <q-chip color="secondary" text-color="white" icon="style">Quasar</q-chip>
          <q-chip color="accent" text-color="white" icon="storage">Pinia</q-chip>
          <q-chip color="positive" text-color="white" icon="route">Vue Router</q-chip>
          <q-chip color="warning" text-color="white" icon="http">Axios</q-chip>
          <q-chip color="info" text-color="white" icon="speed">Vite</q-chip>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-actions align="center">
        <q-btn
          color="primary"
          label="Перейти на главную"
          icon="home"
          size="lg"
          @click="goHome"
        />
      </q-card-actions>
    </q-card>

    <q-card flat bordered>
      <q-card-section class="text-center">
        <div class="text-caption text-grey-7">
          Разработано в 2026 году · Учебный проект МИСИС
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>
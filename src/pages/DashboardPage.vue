<template>
  <q-page padding>
    <div class="text-h5 q-mb-md">Добро пожаловать, {{ auth.userName }}!</div>

    <div class="row q-gutter-md q-mb-lg">
      <div class="col-12 col-sm-6 col-md-3">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-caption text-grey-7">Всего задач</div>
            <div class="text-h4">{{ store.stats.total }}</div>
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-caption text-grey-7">Открыто</div>
            <div class="text-h4 text-grey">{{ store.stats.open }}</div>
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-caption text-grey-7">В работе</div>
            <div class="text-h4 text-info">{{ store.stats.inProgress }}</div>
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12 col-sm-6 col-md-3">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-caption text-grey-7">Выполнено</div>
            <div class="text-h4 text-positive">{{ store.stats.done }}</div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <q-card flat bordered>
      <q-card-section>
        <div class="text-h6">Быстрый доступ</div>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <q-btn
          color="primary"
          label="Перейти к задачам"
          icon="task_alt"
          :to="{ name: 'tasks' }"
        />
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { useAuthStore } from "../stores/auth-store";
import { useTasksStore } from "../stores/tasks-store";

const auth = useAuthStore();
const store = useTasksStore();
</script>

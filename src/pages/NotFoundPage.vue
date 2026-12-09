<template>
  <q-layout>
    <q-page-container>
      <q-page class="flex flex-center">
        <div class="text-center">
          <div class="text-h1 text-weight-bold text-primary">404</div>
          <div class="text-h6 q-mt-sm">Страница не найдена</div>
          <q-btn
            class="q-mt-md"
            color="primary"
            label="На главную"
            :to="{ name: 'dashboard' }"
          />
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

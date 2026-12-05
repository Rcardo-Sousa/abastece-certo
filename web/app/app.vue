<template>
  <!--
    Raiz do site. Os layouts (app/layouts) entram pelas rotas: cada `*.route.ts` usa
    `useLayoutRoute(rotas, 'LayoutDefault')`, que coloca a tela dentro do layout.
  -->
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

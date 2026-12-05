<script setup lang="ts">
import { Star } from 'lucide-vue-next'
import useFavoriteListStore from './favorite-list.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

const store = useFavoriteListStore()
const preferences = useUserPreferencesStore()
store.init()

useHead({ title: 'Favoritos' })
</script>

<template>
  <XPageContainer>
    <XPageHeader title="Favoritos" subtitle="Os postos onde você costuma abastecer, salvos neste aparelho." />

    <XPageEmpty v-if="store.count === 0" title="Nenhum posto salvo ainda">
      No mapa, abra um posto e toque na
      <Star :size="16" class="inline align-[-2px] text-ink" aria-label="estrela" />
      para salvar. Aqui você vê o preço atual de cada um e avisamos quando algum baixar.
      <template #action>
        <XButton :to="{ name: 'station-map' }" label="Ir para o mapa" />
      </template>
    </XPageEmpty>

    <template v-else>
      <XSelectFuel v-model="preferences.fuel" />
      <XAlert v-if="store.error" :text="store.error" />
      <ul class="flex flex-col gap-2" :class="store.isLoading && 'opacity-60'">
        <FavoriteListItem v-for="row in store.rows" :key="row.station.id" v-bind="row" />
      </ul>
    </template>
  </XPageContainer>
</template>

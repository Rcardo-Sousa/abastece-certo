<script setup lang="ts">
import useStationDetailStore from './station-detail.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

const store = useStationDetailStore()
const preferences = useUserPreferencesStore()
const params = useParams<{ stationId: string }>()

// Trocar de posto (ex.: "o mais barato é...") reaproveita a tela: recarrega pelo id.
watch(
  () => params.value.stationId,
  () => store.init(),
  { immediate: true },
)
watch(
  () => preferences.fuel,
  () => store.findComparison(),
)

useHead({ title: () => store.title })
</script>

<template>
  <XModal :label="`Detalhes de ${store.title}`" @close="store.goClose()">
    <XModalHeader :title="store.title" @close="store.goClose()">
      <p class="mt-0.5 text-sm text-ink-muted">
        {{ store.subtitle }}<template v-if="store.subtitle && store.distanceText"> · </template>
        <span class="num">{{ store.distanceText }}</span>
      </p>
      <p v-if="store.station?.address" class="mt-0.5 text-sm text-ink-muted">{{ store.station.address }}</p>
    </XModalHeader>

    <XModalBody>
      <XAlert v-if="store.error" :text="store.error" />
      <p v-else-if="!store.station" class="text-ink-muted">Carregando o posto…</p>
      <div v-else class="flex flex-col gap-5">
        <StationDetailActions />
        <StationDetailPrices />
        <StationDetailCompare />
        <StationDetailRating />
        <StationDetailHistory />
      </div>
    </XModalBody>
  </XModal>
</template>

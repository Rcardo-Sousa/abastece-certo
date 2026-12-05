<script setup lang="ts">
import useStationPriceReportStore from './station-price-report.store'

const store = useStationPriceReportStore()
store.init()

useHead({ title: () => `Informar preço · ${store.title}` })
</script>

<template>
  <XModal :label="`Informar preço em ${store.title}`" @close="store.goClose()">
    <XModalHeader :title="store.title" back @close="store.goClose()">
      <p class="mt-0.5 text-sm text-ink-muted">Informar preço</p>
    </XModalHeader>
    <XModalBody>
      <StationPriceReportForm />
    </XModalBody>
  </XModal>
</template>

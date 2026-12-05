<script setup lang="ts">
import useRankingListStore from './ranking-list.store'

const store = useRankingListStore()
onMounted(() => store.find())

useHead({ title: 'Ranking' })
</script>

<template>
  <XPageContainer>
    <XPageHeader
      title="Onde vale a pena abastecer"
      subtitle="Ordenado pelo custo real: o abastecimento mais o combustível gasto para ir e voltar até o posto."
    />
    <RankingListOptions />
    <XAlert v-if="store.error" :text="store.error" />
    <RankingListItems />
    <RankingListMethod />
  </XPageContainer>
</template>

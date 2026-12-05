<script setup lang="ts">
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Metodologia do ranking explicada na tela (transparência das contas). */
const preferences = useUserPreferencesStore()
</script>

<template>
  <XCard title="Como o ranking é calculado">
    <ol class="mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-ink-muted">
      <li>
        Entram só postos com preço de {{ FUEL_LABELS[preferences.fuel].toLowerCase() }} coletado nos últimos
        {{ STALE_AFTER_DAYS }} dias, pela ANP ou por motoristas. Preço mais velho não ranqueia.
      </li>
      <li>
        Custo real = litros × preço + combustível gasto para ir e voltar até o posto (2 × distância ÷ km por litro ×
        preço).
      </li>
      <li>A economia compara com o posto com preço mais próximo de você: o que você gastaria sem consultar o app.</li>
      <li>
        O custo é uma estimativa feita com o consumo e os litros que você informou acima ({{
          preferences.vehicle.kmPerLiter
        }}
        km/l, {{ preferences.vehicle.liters }} litros). A distância é em linha reta; pela rua costuma ser um pouco
        maior.
      </li>
      <li>Preços com até 7 dias têm confiança alta; de 8 a 15 dias, mostramos há quantos dias foram coletados.</li>
    </ol>
    <p class="mt-3 text-sm text-ink-muted">
      Fontes: Levantamento de Preços da ANP (semanal, por amostra), cadastro de revendedores da ANP e preços informados
      por motoristas.
    </p>
  </XCard>
</template>

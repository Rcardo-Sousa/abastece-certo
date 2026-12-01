<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

import { formatDay, formatPrice, localDate } from '@/services/format'

/**
 * Linha do preço no tempo (uma série): a média em laterita e, quando houver,
 * a faixa entre o menor e o maior preço como um véu de 10%. Cruz que segue o
 * ponteiro (ou as setas do teclado) e tabela com os mesmos números.
 */
export interface ChartPoint {
  /** "AAAA-MM-DD" */
  date: string
  value: number
  low?: number
  high?: number
  /** Quantos postos entraram no ponto (amostra). */
  count?: number
}

const props = withDefaults(
  defineProps<{
    points: ChartPoint[]
    title: string
    height?: number
    unitSuffix?: string
    /** Pontos com amostra menor que isso: tracejado e ponto vazado (pouco confiáveis). */
    minCount?: number
  }>(),
  { height: 200, unitSuffix: '', minCount: 0 },
)

const wrapper = useTemplateRef<HTMLDivElement>('wrapper')
const width = ref(600)
const active = ref<number | null>(null)
let observer: ResizeObserver | null = null

onMounted(() => {
  if (!wrapper.value) return
  observer = new ResizeObserver(([entry]) => {
    if (entry) width.value = Math.max(260, entry.contentRect.width)
  })
  observer.observe(wrapper.value)
})
onBeforeUnmount(() => observer?.disconnect())

const pad = { top: 14, right: 64, bottom: 26, left: 44 }

const geometry = computed(() => {
  const pts = props.points
  const w = width.value
  const h = props.height
  if (pts.length === 0) return null
  const times = pts.map((p) => localDate(p.date).getTime())
  const lows = pts.map((p) => p.low ?? p.value)
  const highs = pts.map((p) => p.high ?? p.value)
  // Eixo Y em passos de R$ 0,10 (ou 0,50 quando a faixa é larga), arredondado.
  const rawMin = Math.min(...lows)
  const rawMax = Math.max(...highs)
  const step = rawMax - rawMin > 1.2 ? 0.5 : 0.1
  const yMin = Math.floor(rawMin / step) * step
  const yMax = Math.max(Math.ceil(rawMax / step) * step, yMin + step)
  const t0 = Math.min(...times)
  const t1 = Math.max(...times)
  const x = (t: number) => pad.left + (t1 === t0 ? (w - pad.left - pad.right) / 2 : ((t - t0) / (t1 - t0)) * (w - pad.left - pad.right))
  const y = (v: number) => pad.top + (1 - (v - yMin) / (yMax - yMin)) * (h - pad.top - pad.bottom)

  const coords = pts.map((p, i) => ({ x: x(times[i]!), y: y(p.value), low: y(lows[i]!), high: y(highs[i]!) }))
  // Trechos que tocam um ponto de amostra pequena vão para o caminho tracejado.
  const weak = pts.map((p) => p.count !== undefined && p.count < props.minCount)
  let line = ''
  let dashed = ''
  coords.forEach((c, i) => {
    if (i === 0) return
    const prev = coords[i - 1]!
    const seg = `M${prev.x.toFixed(1)},${prev.y.toFixed(1)}L${c.x.toFixed(1)},${c.y.toFixed(1)}`
    if (weak[i] || weak[i - 1]) dashed += seg
    else line += seg
  })
  const weakPoints = coords.filter((_, i) => weak[i])
  const hasBand = pts.some((p) => p.low !== undefined && p.high !== undefined && p.high > p.low)
  const band = hasBand
    ? `${coords.map((c, i) => `${i ? 'L' : 'M'}${c.x.toFixed(1)},${c.high.toFixed(1)}`).join('')}` +
      `${[...coords].reverse().map((c) => `L${c.x.toFixed(1)},${c.low.toFixed(1)}`).join('')}Z`
    : null

  const ticksCount = Math.round((yMax - yMin) / step)
  const stride = Math.max(1, Math.ceil(ticksCount / 4))
  const yTicks = Array.from({ length: ticksCount + 1 }, (_, i) => yMin + i * step)
    .filter((_, i) => i % stride === 0)
    .map((v) => ({ v, y: y(v) }))

  // Rótulos do eixo X: no máximo ~5, do primeiro ao último ponto.
  const xStride = Math.max(1, Math.ceil(pts.length / 5))
  const xTicks = pts
    .map((p, i) => ({ i, label: formatDay(p.date), x: coords[i]!.x }))
    .filter((t) => t.i % xStride === 0 || t.i === pts.length - 1)

  return { coords, line, dashed, weakPoints, band, yTicks, xTicks, w, h }
})

const last = computed(() => props.points.at(-1) ?? null)
const activePoint = computed(() => (active.value === null ? null : props.points[active.value] ?? null))
const activeCoord = computed(() => (active.value === null ? null : geometry.value?.coords[active.value] ?? null))

function nearest(clientX: number) {
  const g = geometry.value
  const svg = wrapper.value?.querySelector('svg')
  if (!g || !svg) return
  const left = svg.getBoundingClientRect().left
  let best = 0
  for (let i = 1; i < g.coords.length; i++) {
    if (Math.abs(g.coords[i]!.x - (clientX - left)) < Math.abs(g.coords[best]!.x - (clientX - left))) best = i
  }
  active.value = best
}

function onKey(event: KeyboardEvent) {
  const n = props.points.length
  if (!n) return
  if (event.key === 'ArrowRight') active.value = Math.min(n - 1, (active.value ?? -1) + 1)
  else if (event.key === 'ArrowLeft') active.value = Math.max(0, (active.value ?? n) - 1)
  else return
  event.preventDefault()
}

const money = (v: number) => formatPrice(v)
</script>

<template>
  <figure ref="wrapper" class="relative">
    <figcaption class="sr-only">{{ title }}</figcaption>
    <p v-if="points.length < 2" class="rounded-(--radius-card) bg-stone-soft px-3 py-6 text-center text-sm text-ink-muted">
      Ainda não há preços suficientes neste período para desenhar a evolução.
    </p>
    <template v-else-if="geometry">
      <svg
        :width="geometry.w"
        :height="geometry.h"
        class="block touch-pan-y"
        tabindex="0"
        role="img"
        :aria-label="`${title}. Use as setas para percorrer os pontos.`"
        @pointermove="nearest($event.clientX)"
        @pointerleave="active = null"
        @keydown="onKey"
        @blur="active = null"
      >
        <g>
          <line
            v-for="t in geometry.yTicks"
            :key="t.v"
            :x1="pad.left"
            :x2="geometry.w - pad.right"
            :y1="t.y"
            :y2="t.y"
            stroke="#E1E6E9"
            stroke-width="1"
          />
          <text
            v-for="t in geometry.yTicks"
            :key="`l${t.v}`"
            :x="pad.left - 6"
            :y="t.y + 4"
            text-anchor="end"
            class="num fill-ink-muted text-[11px]"
          >
            {{ t.v.toFixed(2).replace('.', ',') }}
          </text>
          <text
            v-for="t in geometry.xTicks"
            :key="`x${t.i}`"
            :x="t.x"
            :y="geometry.h - 6"
            text-anchor="middle"
            class="num fill-ink-muted text-[11px]"
          >
            {{ t.label }}
          </text>
        </g>
        <path v-if="geometry.band" :d="geometry.band" fill="#A3361E" fill-opacity="0.1" />
        <path :d="geometry.line" fill="none" stroke="#A3361E" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
        <path
          v-if="geometry.dashed"
          :d="geometry.dashed"
          fill="none"
          stroke="#A3361E"
          stroke-width="2"
          stroke-dasharray="3 5"
          stroke-linecap="round"
        />
        <circle
          v-for="(c, i) in geometry.weakPoints"
          :key="`w${i}`"
          :cx="c.x"
          :cy="c.y"
          r="4"
          fill="#FFFFFF"
          stroke="#A3361E"
          stroke-width="2"
        />
        <circle
          :cx="geometry.coords.at(-1)!.x"
          :cy="geometry.coords.at(-1)!.y"
          r="4"
          fill="#A3361E"
          stroke="#FFFFFF"
          stroke-width="2"
        />
        <text
          v-if="last"
          :x="geometry.coords.at(-1)!.x + 8"
          :y="geometry.coords.at(-1)!.y + 4"
          class="num fill-ink text-[12px] font-bold"
        >
          {{ money(last.value) }}{{ unitSuffix }}
        </text>
        <g v-if="activeCoord">
          <line :x1="activeCoord.x" :x2="activeCoord.x" :y1="pad.top" :y2="geometry.h - pad.bottom" stroke="#1E1B18" stroke-width="1" />
          <circle :cx="activeCoord.x" :cy="activeCoord.y" r="4" fill="#A3361E" stroke="#FFFFFF" stroke-width="2" />
        </g>
      </svg>
      <div
        v-if="activePoint && activeCoord"
        class="pointer-events-none absolute top-0 rounded-(--radius-card) border border-line bg-surface px-2.5 py-1.5 text-sm shadow-[0_4px_12px_rgb(30_27_24/0.12)]"
        :style="{ left: `${Math.min(activeCoord.x + 10, geometry.w - 150)}px` }"
        role="status"
      >
        <strong class="num block text-base">{{ money(activePoint.value) }}{{ unitSuffix }}</strong>
        <span class="num block text-ink-muted">
          {{ formatDay(activePoint.date) }}
          <template v-if="activePoint.low !== undefined && activePoint.high !== undefined">
            · de {{ money(activePoint.low) }} a {{ money(activePoint.high) }}
          </template>
          <template v-if="activePoint.count !== undefined">
            · {{ activePoint.count }} {{ activePoint.count === 1 ? 'posto' : 'postos' }}
          </template>
        </span>
      </div>
      <details class="mt-2 text-sm">
        <summary class="cursor-pointer font-bold text-ink-muted">Ver em tabela</summary>
        <table class="num mt-2 w-full text-left">
          <thead>
            <tr class="text-ink-muted">
              <th class="py-1 font-bold">Data</th>
              <th class="py-1 font-bold">Preço</th>
              <th v-if="points[0]?.low !== undefined" class="py-1 font-bold">Menor – maior</th>
              <th v-if="points[0]?.count !== undefined" class="py-1 font-bold">Postos</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in points" :key="p.date" class="border-t border-line">
              <td class="py-1">{{ formatDay(p.date) }}</td>
              <td class="py-1">{{ money(p.value) }}</td>
              <td v-if="p.low !== undefined && p.high !== undefined" class="py-1">
                {{ money(p.low) }} – {{ money(p.high) }}
              </td>
              <td v-if="p.count !== undefined" class="py-1">{{ p.count }}</td>
            </tr>
          </tbody>
        </table>
      </details>
    </template>
  </figure>
</template>

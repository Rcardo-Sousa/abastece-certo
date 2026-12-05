<script setup lang="ts">
import L, { type Map as LeafletMap, type Marker } from 'leaflet'
import 'leaflet.markercluster'
import type { Station } from '~/services/station/station.model'
import type { LatLng } from '~/types/lat-lng'
import type { MapFlyTarget, MapView } from '~/types/map-view'

/**
 * O mapa em si (Leaflet). Só desenha: recebe os dados por props e avisa por eventos.
 * Marcador dourado = tem preço; cinza = sem preço; verde = melhor custo.
 */
const props = defineProps<{
  stations: Station[]
  fuel: FuelEnum
  selectedId: string | null
  /** Posto com o menor custo real perto do motorista (pílula verde). */
  bestId: string | null
  user: LatLng | null
  userAccuracy: number | null
  /** Centro dos anéis de distância: o motorista, ou o centro do mapa sem localização. */
  origin: LatLng
  /** Quando muda, o mapa voa até o ponto. */
  flyTarget: MapFlyTarget | null
}>()

const emit = defineEmits<{
  viewChange: [view: MapView]
  select: [station: Station]
  /** O motorista arrastou o ponto azul para corrigir a posição. */
  userMove: [position: LatLng]
}>()

const container = useTemplateRef<HTMLDivElement>('container')
let map: LeafletMap | null = null
const userLayer = L.layerGroup()
const markers = new Map<string, Marker>()

/** Preço guardado no marcador, para o agrupamento mostrar o menor do grupo. */
type PricedMarkerOptions = L.MarkerOptions & { price?: number }

// Agrupamento: o grupo mostra quantos postos tem e o menor preço entre eles.
const clusters = L.markerClusterGroup({
  maxClusterRadius: 40,
  disableClusteringAtZoom: 14,
  showCoverageOnHover: false,
  spiderfyOnMaxZoom: false,
  chunkedLoading: true,
  iconCreateFunction(cluster) {
    const prices = cluster
      .getAllChildMarkers()
      .map((m) => (m.options as PricedMarkerOptions).price)
      .filter((p): p is number => p !== undefined)
    const count = cluster.getChildCount()
    const min = prices.length ? Math.min(...prices) : null
    const html =
      min !== null
        ? `<span class="cluster" title="${count} postos, desde R$ ${min.toFixed(2).replace('.', ',')}"><b>${count}</b>${min.toFixed(2).replace('.', ',')}</span>`
        : `<span class="cluster cluster--none" title="${count} postos sem preço"><b>${count}</b></span>`
    return L.divIcon({ html, className: '', iconSize: [0, 0] })
  },
})

function pinIcon(station: Station): { icon: L.DivIcon; price?: number } {
  const price = priceFor(station, props.fuel)
  const selected = station.id === props.selectedId ? ' pin--selected' : ''
  if (!price) {
    return {
      icon: L.divIcon({ html: `<span class="pin pin--none${selected}"></span>`, className: '', iconSize: [0, 0] }),
    }
  }
  const best = station.id === props.bestId ? ' pin--best' : ''
  const text = price.value.toFixed(Math.round(price.value * 1000) % 10 === 0 ? 2 : 3).replace('.', ',')
  return {
    icon: L.divIcon({ html: `<span class="pin${best}${selected}">${text}</span>`, className: '', iconSize: [0, 0] }),
    price: price.value,
  }
}

function renderStations() {
  const keep = new Set(props.stations.map((s) => s.id))
  for (const [id, marker] of markers) {
    if (!keep.has(id)) {
      clusters.removeLayer(marker)
      markers.delete(id)
    }
  }
  const added: Marker[] = []
  for (const station of props.stations) {
    const { icon, price } = pinIcon(station)
    const existing = markers.get(station.id)
    if (existing) {
      existing.setIcon(icon)
      ;(existing.options as PricedMarkerOptions).price = price
      continue
    }
    const marker = L.marker([station.lat, station.lng], {
      icon,
      title: stationLabel(station),
      keyboard: true,
      riseOnHover: true,
    })
    ;(marker.options as PricedMarkerOptions).price = price
    // Busca o posto pelo id na hora do clique: os dados podem ter sido atualizados.
    marker.on('click', () => {
      const latest = props.stations.find((s) => s.id === station.id)
      if (latest) emit('select', latest)
    })
    markers.set(station.id, marker)
    added.push(marker)
  }
  clusters.addLayers(added)
  clusters.refreshClusters()
}

function renderUser() {
  userLayer.clearLayers()
  // Curvas de nível sempre visíveis: em volta do motorista ou do centro do mapa.
  const { lat, lng } = props.origin

  for (const radius of MAP_RINGS_METERS) {
    L.circle([lat, lng], {
      radius,
      color: '#A3361E',
      weight: 2,
      opacity: props.user ? 0.8 : 0.55,
      dashArray: props.user ? undefined : '1 6',
      lineCap: 'round',
      fill: false,
      interactive: false,
      className: 'contour-ring',
    }).addTo(userLayer)
    // Rótulo no topo do anel: 1 grau de latitude ≈ 111,32 km.
    L.marker([lat + radius / 111_320, lng], {
      icon: L.divIcon({ html: `<span class="ring-label">${radius / 1000} km</span>`, className: '', iconSize: [0, 0] }),
      interactive: false,
      keyboard: false,
    }).addTo(userLayer)
  }

  if (!props.user) return
  if (props.userAccuracy) {
    L.circle([props.user.lat, props.user.lng], {
      radius: props.userAccuracy,
      color: '#1F5FBF',
      weight: 1,
      fillColor: '#1F5FBF',
      fillOpacity: 0.08,
      interactive: false,
    }).addTo(userLayer)
  }

  // Arrastável: no computador a posição do navegador costuma ser aproximada.
  L.marker([props.user.lat, props.user.lng], {
    icon: L.divIcon({ html: '<span class="user-dot"></span>', className: '', iconSize: [0, 0] }),
    draggable: true,
    zIndexOffset: 1000,
    title: 'Você está aqui. Arraste para corrigir.',
  })
    .on('dragend', (event) => {
      const position = (event.target as Marker).getLatLng()
      emit('userMove', { lat: position.lat, lng: position.lng })
    })
    .addTo(userLayer)
}

function currentView(m: LeafletMap): MapView {
  const center = m.getCenter()
  return { lat: center.lat, lng: center.lng, radius: center.distanceTo(m.getBounds().getNorthEast()) }
}

function flyTo(target: MapFlyTarget | null) {
  if (target) map?.flyTo([target.lat, target.lng], target.zoom, { duration: 0.6 })
}

onMounted(() => {
  if (!container.value) return
  map = L.map(container.value, { zoomControl: false }).setView(
    [MAP_DEFAULT_CENTER.lat, MAP_DEFAULT_CENTER.lng],
    MAP_DEFAULT_ZOOM,
  )
  L.control.zoom({ position: 'bottomright' }).addTo(map)
  L.tileLayer(MAP_TILE_URL, { attribution: MAP_TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map)
  map.attributionControl.setPrefix(false)
  map.attributionControl.addAttribution(MAP_PRICES_ATTRIBUTION)
  clusters.addTo(map)
  userLayer.addTo(map)
  renderStations()
  renderUser()
  map.on('moveend', () => map && emit('viewChange', currentView(map)))
  emit('viewChange', currentView(map))
  flyTo(props.flyTarget)
})

watch(() => [props.stations, props.fuel, props.selectedId, props.bestId], renderStations)
watch(() => [props.user, props.userAccuracy, props.origin], renderUser)
watch(() => props.flyTarget, flyTo)

onBeforeUnmount(() => {
  map?.remove()
  map = null
  markers.clear()
})
</script>

<template>
  <div ref="container" class="h-full w-full" role="region" aria-label="Mapa de postos" />
</template>

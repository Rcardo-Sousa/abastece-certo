import type { LatLngTuple } from 'leaflet'

/** Centro entre Cuiabá e Várzea Grande. */
export const DEFAULT_CENTER: LatLngTuple = [-15.6145, -56.0917]
export const DEFAULT_ZOOM = 13

/**
 * Mapa do OpenStreetMap: uso livre com atribuição e volume moderado. Na tela ele
 * aparece em tons de cinza (CSS), para os preços em dourado se destacarem.
 */
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

/** Cadastro de postos e preços: dados abertos da ANP. */
export const PRICES_ATTRIBUTION =
  'Preços e cadastro: <a href="https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos">ANP</a>'

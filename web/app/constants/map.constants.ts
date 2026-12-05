/** Centro entre Cuiabá e Várzea Grande. */
export const MAP_DEFAULT_CENTER = { lat: -15.6145, lng: -56.0917 }
export const MAP_DEFAULT_ZOOM = 13

/**
 * Mapa do OpenStreetMap: uso livre com atribuição e volume moderado. Na tela ele
 * aparece em tons de cinza (CSS), para os preços em dourado se destacarem.
 */
export const MAP_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const MAP_TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

/** Cadastro de postos e preços: dados abertos da ANP. */
export const MAP_PRICES_ATTRIBUTION =
  'Preços e cadastro: <a href="https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos">ANP</a>'

/** Anéis de distância (curvas de nível) em volta do motorista. */
export const MAP_RINGS_METERS = [1000, 2000, 5000]

/** Raio máximo de busca de postos aceito pela API. */
export const MAP_MAX_RADIUS_METERS = 20_000

/** Raio usado no cartão "melhor custo" do mapa. */
export const MAP_BEST_VALUE_RADIUS_METERS = 5000

/** Acima disso, avisamos que a posição é aproximada (típico de computador sem GPS). */
export const LOCATION_ROUGH_ACCURACY_METERS = 100

import type { LatLng } from './lat-lng'

/** O que está visível no mapa: o centro e a distância até o canto da tela. */
export interface MapView extends LatLng {
  /** Distância do centro até o canto da tela, em metros. */
  radius: number
}

/** Pedido para o mapa centralizar num ponto (busca, "minha localização", posto aberto). */
export interface MapFlyTarget extends LatLng {
  zoom: number
}

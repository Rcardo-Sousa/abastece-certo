import { computed } from 'vue'

import { FUELS } from '@/services/format'
import type { Fuel } from '@/services/types'

import { persistentRef } from './persistent'

export interface Vehicle {
  kind: 'moto' | 'carro'
  /** Consumo do veículo. */
  kmPerLiter: number
  /** Quanto costuma abastecer por vez. */
  liters: number
}

/** Pontos de partida editáveis: moto 150 cc e carro popular flex. */
export const VEHICLE_PRESETS: Record<Vehicle['kind'], Vehicle> = {
  moto: { kind: 'moto', kmPerLiter: 35, liters: 10 },
  carro: { kind: 'carro', kmPerLiter: 11, liters: 35 },
}

const isFuel = (value: unknown): value is Fuel => FUELS.includes(value as Fuel)

const isVehicle = (value: unknown): value is Vehicle => {
  const v = value as Vehicle
  return (
    typeof v === 'object' &&
    v !== null &&
    (v.kind === 'moto' || v.kind === 'carro') &&
    typeof v.kmPerLiter === 'number' &&
    v.kmPerLiter >= 3 &&
    v.kmPerLiter <= 80 &&
    typeof v.liters === 'number' &&
    v.liters >= 1 &&
    v.liters <= 100
  )
}

const isIdList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((id) => typeof id === 'string') && value.length <= 50

// Estado único do app (módulo = singleton): todas as telas veem o mesmo valor.
const fuel = persistentRef<Fuel>('ac:fuel', 'gasolina', isFuel)
const vehicle = persistentRef<Vehicle>('ac:vehicle', VEHICLE_PRESETS.moto, isVehicle)
const favorites = persistentRef<string[]>('ac:favorites', [], isIdList)

/** Combustível escolhido: vale para mapa, ranking e favoritos. */
export function useFuel() {
  return fuel
}

export function useVehicle() {
  return vehicle
}

/** Favoritos salvos no aparelho (até 50 postos). */
export function useFavorites() {
  const ids = favorites
  return {
    ids,
    count: computed(() => ids.value.length),
    isFavorite: (id: string) => ids.value.includes(id),
    toggle(id: string) {
      ids.value = ids.value.includes(id)
        ? ids.value.filter((x) => x !== id)
        : [id, ...ids.value].slice(0, 50)
    },
  }
}

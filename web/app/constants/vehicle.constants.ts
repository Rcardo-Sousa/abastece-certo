import type { Vehicle } from '~/types/vehicle'

/** Pontos de partida editáveis: moto 150 cc e carro popular flex. */
export const VEHICLE_PRESETS: Record<VehicleKindEnum, Vehicle> = {
  [VehicleKindEnum.MOTO]: { kind: VehicleKindEnum.MOTO, kmPerLiter: 35, liters: 10 },
  [VehicleKindEnum.CARRO]: { kind: VehicleKindEnum.CARRO, kmPerLiter: 11, liters: 35 },
}

export const VEHICLE_LABELS: Record<VehicleKindEnum, string> = {
  [VehicleKindEnum.MOTO]: 'Moto',
  [VehicleKindEnum.CARRO]: 'Carro',
}

/** Limites aceitos nos campos do veículo (iguais aos da API). */
export const VEHICLE_LIMITS = {
  kmPerLiter: { min: 3, max: 80 },
  liters: { min: 1, max: 100 },
}

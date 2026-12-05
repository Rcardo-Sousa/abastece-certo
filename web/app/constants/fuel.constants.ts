/** Ordem dos combustíveis em toda a interface. */
export const FUEL_ORDER: FuelEnum[] = [
  FuelEnum.GASOLINA,
  FuelEnum.ETANOL,
  FuelEnum.DIESEL_S10,
  FuelEnum.DIESEL,
  FuelEnum.GASOLINA_ADITIVADA,
  FuelEnum.GNV,
]

export const FUEL_LABELS: Record<FuelEnum, string> = {
  [FuelEnum.GASOLINA]: 'Gasolina',
  [FuelEnum.ETANOL]: 'Etanol',
  [FuelEnum.DIESEL_S10]: 'Diesel S10',
  [FuelEnum.DIESEL]: 'Diesel S500',
  [FuelEnum.GASOLINA_ADITIVADA]: 'Gasolina aditivada',
  [FuelEnum.GNV]: 'GNV',
}

/** Rótulo curto, para chips e colunas estreitas. */
export const FUEL_SHORT_LABELS: Record<FuelEnum, string> = {
  ...FUEL_LABELS,
  [FuelEnum.GASOLINA_ADITIVADA]: 'Aditivada',
}

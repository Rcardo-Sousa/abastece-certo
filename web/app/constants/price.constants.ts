/** Preço com mais dias que isso aparece esmaecido (e não entra no ranking). */
export const STALE_AFTER_DAYS = 15

/** Faixa de preço aceita no envio do motorista (R$ por litro ou m³). */
export const MIN_PRICE = 2
export const MAX_PRICE = 15

/** Diferença maior que isso (20%) em relação à média pede confirmação no envio. */
export const SUSPICIOUS_PRICE_DIFF = 0.2

export const PRICE_SOURCE_LABELS: Record<PriceSourceEnum, string> = {
  [PriceSourceEnum.ANP]: 'ANP',
  [PriceSourceEnum.DRIVER]: 'Motorista',
}

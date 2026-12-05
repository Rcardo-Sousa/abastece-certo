/** 6.49 → "R$ 6,49"; 6.499 → "R$ 6,499"; GNV leva "/m³". */
export function formatPrice(value: number, fuel?: FuelEnum): string {
  const text = value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  })
  return `${text.replace(/\s/g, ' ')}${fuel === FuelEnum.GNV ? '/m³' : ''}`
}

/** Valor em reais com 2 casas: 66.3 → "R$ 66,30". */
export function formatMoney(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\s/g, ' ')
}

/** "6,49", "6.49", "R$ 6,499" → número; null se não for um preço plausível. */
export function parsePriceInput(text: string): number | null {
  const cleaned = text.replace(/r\$|\s/gi, '').replace(',', '.')
  if (!/^\d{1,2}(\.\d{1,3})?$/.test(cleaned)) return null
  const value = Number(cleaned)
  return value >= MIN_PRICE && value <= MAX_PRICE ? value : null
}

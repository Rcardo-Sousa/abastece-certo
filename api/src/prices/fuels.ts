export const FUELS = [
  'gasolina',
  'gasolina_aditivada',
  'etanol',
  'diesel',
  'diesel_s10',
  'gnv',
] as const;

export type Fuel = (typeof FUELS)[number];

/** Preço plausível (R$/litro ou R$/m³): fora disso é erro de digitação. Vale para ANP e motoristas. */
export const MIN_PRICE = 2;
export const MAX_PRICE = 15;

/** De onde veio o preço: pesquisa da ANP ou motorista. */
export type PriceSource = 'anp' | 'driver';

/**
 * Único lugar que traduz os nomes de produto da ANP para os nossos.
 * "DIESEL" na pesquisa de preços é o S500.
 */
const ANP_PRODUCT_TO_FUEL: Record<string, Fuel> = {
  GASOLINA: 'gasolina',
  'GASOLINA ADITIVADA': 'gasolina_aditivada',
  ETANOL: 'etanol',
  DIESEL: 'diesel',
  'DIESEL S10': 'diesel_s10',
  GNV: 'gnv',
};

export function fuelFromAnpProduct(product: string): Fuel | null {
  return ANP_PRODUCT_TO_FUEL[product.trim().toUpperCase()] ?? null;
}

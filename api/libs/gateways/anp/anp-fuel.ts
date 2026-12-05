import { FuelEnum } from '#lib/model/enums/fuel.enum.js';

/**
 * Único lugar que traduz os nomes de produto da ANP para os nossos.
 * "DIESEL" na pesquisa de preços é o S500.
 */
const ANP_PRODUCT_TO_FUEL: Record<string, FuelEnum> = {
    GASOLINA: FuelEnum.GASOLINA,
    'GASOLINA ADITIVADA': FuelEnum.GASOLINA_ADITIVADA,
    ETANOL: FuelEnum.ETANOL,
    DIESEL: FuelEnum.DIESEL,
    'DIESEL S10': FuelEnum.DIESEL_S10,
    GNV: FuelEnum.GNV,
};

export function fuelFromAnpProduct(product: string): FuelEnum | null {
    return ANP_PRODUCT_TO_FUEL[product.trim().toUpperCase()] ?? null;
}

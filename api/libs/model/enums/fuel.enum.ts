/** Combustíveis que o app acompanha (mesmos valores gravados na coluna `prices.fuel`). */
export enum FuelEnum {
    GASOLINA = 'gasolina',
    GASOLINA_ADITIVADA = 'gasolina_aditivada',
    ETANOL = 'etanol',
    /** "DIESEL" na pesquisa da ANP é o S500. */
    DIESEL = 'diesel',
    DIESEL_S10 = 'diesel_s10',
    GNV = 'gnv',
}

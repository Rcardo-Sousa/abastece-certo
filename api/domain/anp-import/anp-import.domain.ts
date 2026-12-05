export interface AnpRegistrySummary {
    /** Postos no cadastro da ANP (Cuiabá e Várzea Grande). */
    registry: number;
    /** Ligados a um posto que já estava no mapa. */
    linked: number;
    /** Sem par no mapa: viraram postos novos. */
    created: number;
}

export interface AnpPricesSummary {
    rows: number;
    inserted: number;
    /** CNPJs com preço que não estão em nenhum posto do mapa. */
    unknownCnpjs: number;
}

export type AnpImportSummary = AnpRegistrySummary & AnpPricesSummary;

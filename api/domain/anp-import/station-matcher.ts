import type { AnpStation } from '#lib/gateways/anp/anp-registry.js';
import { distanceMeters } from '#lib/utils/distance-meters.js';

/**
 * Raio para considerar que um posto do cadastro da ANP e um do OpenStreetMap são
 * o mesmo. Medido nos dados de Cuiabá/VG: 123 de 221 pares ficam a até 60 m e
 * quase nenhum entre 100 e 250 m.
 */
export const MATCH_RADIUS_METERS = 100;

export interface ExistingStation {
    id: string;
    cnpj: string | null;
    lat: number;
    lng: number;
}

export interface MatchResult {
    /** CNPJ → id do posto existente que passa a carregar esse CNPJ (ou já carregava). */
    links: Map<string, string>;
    /** Postos do cadastro sem par no mapa: viram postos novos. */
    creates: AnpStation[];
}

/**
 * Liga cada posto da ANP a um posto existente:
 * 1. pelo CNPJ, se já foi ligado antes;
 * 2. senão, ao posto sem CNPJ mais próximo, até `radius`, um para um: os pares
 *    mais próximos são decididos primeiro, para dois postos vizinhos da ANP não
 *    disputarem o mesmo ponto do mapa.
 */
export function matchStations(
    anp: AnpStation[],
    existing: ExistingStation[],
    radius = MATCH_RADIUS_METERS,
): MatchResult {
    const links = new Map<string, string>();
    const byCnpj = new Map(existing.filter((s) => s.cnpj).map((s) => [s.cnpj as string, s.id]));

    const pending = anp.filter((station) => {
        const id = byCnpj.get(station.cnpj);
        if (id) links.set(station.cnpj, id);
        return !id;
    });
    const free = existing.filter((s) => !s.cnpj);

    const pairs: Array<{ cnpj: string; id: string; d: number }> = [];
    for (const station of pending) {
        for (const candidate of free) {
            const d = distanceMeters(station, candidate);
            if (d <= radius) pairs.push({ cnpj: station.cnpj, id: candidate.id, d });
        }
    }
    pairs.sort((a, b) => a.d - b.d);

    const taken = new Set<string>();
    for (const { cnpj, id } of pairs) {
        if (links.has(cnpj) || taken.has(id)) continue;
        links.set(cnpj, id);
        taken.add(id);
    }

    return { links, creates: pending.filter((station) => !links.has(station.cnpj)) };
}

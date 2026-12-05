import { Injectable } from '@nestjs/common';
import { errorMessage } from '#lib/utils/error-message.js';
import { fetchWithRetry, type FetchRetryOptions } from '../base/fetch-with-retry.js';
import {
    buildFuelQuery,
    CUIABA_VG_BBOX,
    OVERPASS_ENDPOINTS,
    type OverpassElement,
    type StationInput,
    toStationInput,
} from './overpass-stations.js';

/** Cliente do Overpass (consulta ao OpenStreetMap): postos com nome fantasia e bandeira. */
@Injectable()
export class OverpassGateway {
    /** `fetchOptions` existe para os testes trocarem o fetch e a espera entre tentativas. */
    constructor(private readonly fetchOptions: Pick<FetchRetryOptions, 'fetchFn' | 'wait'> = {}) {}

    /**
     * Postos dentro do retângulo. Cada servidor recebe algumas tentativas (eles
     * oscilam com 502/504); se um desistir, tenta o próximo.
     */
    async fetchFuelStations(bbox: readonly number[] = CUIABA_VG_BBOX): Promise<StationInput[]> {
        const body = new URLSearchParams({ data: buildFuelQuery(bbox) });
        const errors: string[] = [];

        for (const endpoint of OVERPASS_ENDPOINTS) {
            try {
                const response = await fetchWithRetry(endpoint, {
                    ...this.fetchOptions,
                    method: 'POST',
                    body,
                    timeoutMs: 90_000,
                });
                const data = (await response.json()) as { elements: OverpassElement[] };
                return data.elements.map(toStationInput).filter((station): station is StationInput => station !== null);
            } catch (error) {
                errors.push(errorMessage(error));
            }
        }

        throw new Error(`Overpass indisponível. ${errors.join(' | ')}`);
    }
}

import { Injectable } from '@nestjs/common';
import { FRESH_PRICE_DAYS, RANKING_PRICE_MAX_AGE_DAYS } from '#lib/model/constants/price.constants.js';
import { RankingConfidenceEnum } from '#lib/model/enums/ranking-confidence.enum.js';
import { ageInDays } from '#lib/utils/age-in-days.js';
import { roundCents } from '#lib/utils/round-cents.js';
import type { RankingCandidate, RankingParams, RankingResult } from './ranking.domain.js';

/**
 * Metodologia do ranking ("onde vale a pena abastecer"):
 *
 * 1. Entram só postos com preço do combustível escolhido coletado há até
 *    RANKING_PRICE_MAX_AGE_DAYS dias (ANP ou motorista). Preço velho não ranqueia.
 * 2. Para cada posto, o custo real do abastecimento é
 *      litros × preço  +  combustível gasto para ir e voltar até o posto
 *    onde o gasto do trajeto = (2 × distância em km ÷ km por litro) × preço.
 * 3. Ordena pelo custo real; empate, o mais perto primeiro.
 * 4. A economia é comparada com o posto com preço mais próximo de você:
 *    é o que você gastaria sem consultar o app.
 *
 * Litros e km/l vêm do motorista (veículo dele). O custo é uma estimativa
 * calculada com esses números, e é apresentado como estimativa.
 */
@Injectable()
export class RankingDomainService {
    rank(candidates: RankingCandidate[], params: RankingParams, today: Date = new Date()): RankingResult {
        const scored = candidates
            .map((candidate) => this.score(candidate, params, today))
            .filter((candidate) => candidate.ageDays <= RANKING_PRICE_MAX_AGE_DAYS);

        if (scored.length === 0) return { params, reference: null, items: [] };

        const nearest = scored.reduce((a, b) => (b.distanceMeters < a.distanceMeters ? b : a));
        const items = scored
            .sort((a, b) => a.totalCost - b.totalCost || a.distanceMeters - b.distanceMeters)
            .map((candidate, index) => ({
                ...candidate,
                rank: index + 1,
                savings: roundCents(nearest.totalCost - candidate.totalCost),
            }));

        return {
            params,
            reference: {
                id: nearest.id,
                name: nearest.name ?? nearest.brand,
                totalCost: nearest.totalCost,
                distanceMeters: nearest.distanceMeters,
            },
            items,
        };
    }

    /** Custo do trajeto, do abastecimento e total de um posto. */
    private score(candidate: RankingCandidate, { liters, kmPerLiter }: RankingParams, today: Date) {
        const ageDays = ageInDays(candidate.collectedOn, today);
        const tripLiters = (2 * candidate.distanceMeters) / 1000 / kmPerLiter;
        const tripCost = tripLiters * candidate.price;
        const fillCost = liters * candidate.price;
        return {
            ...candidate,
            ageDays,
            confidence: ageDays <= FRESH_PRICE_DAYS ? RankingConfidenceEnum.ALTA : RankingConfidenceEnum.MEDIA,
            tripLiters: Math.round(tripLiters * 100) / 100,
            tripCost: roundCents(tripCost),
            fillCost: roundCents(fillCost),
            totalCost: roundCents(fillCost + tripCost),
        };
    }
}

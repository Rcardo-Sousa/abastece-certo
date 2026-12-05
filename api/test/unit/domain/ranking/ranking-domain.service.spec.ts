import { PriceSourceEnum } from '#lib/model/enums/price-source.enum.js';
import { RankingDomainService } from '#domain/ranking/ranking-domain.service.js';
import type { RankingCandidate } from '#domain/ranking/ranking.domain.js';

const TODAY = new Date(2026, 10, 30);

function candidate(overrides: Partial<RankingCandidate>): RankingCandidate {
    return {
        id: 'x',
        name: 'Posto',
        brand: null,
        address: null,
        city: 'Cuiabá',
        lat: -15.6,
        lng: -56.1,
        distanceMeters: 1000,
        price: 6.5,
        source: PriceSourceEnum.ANP,
        collectedOn: '2026-11-25',
        ...overrides,
    };
}

describe('RankingDomainService.rank', () => {
    const service = new RankingDomainService();
    const params = { liters: 10, kmPerLiter: 35 };

    it('soma ao abastecimento o combustível gasto para ir e voltar', () => {
        const { items } = service.rank([candidate({ distanceMeters: 3500 })], params, TODAY);
        // 2 × 3,5 km ÷ 35 km/l = 0,2 l × 6,50 = 1,30
        expect(items[0]).toMatchObject({ tripLiters: 0.2, tripCost: 1.3, fillCost: 65, totalCost: 66.3 });
    });

    it('um posto mais barato e longe pode perder para um mais caro e perto', () => {
        const { items } = service.rank(
            [
                candidate({ id: 'longe', price: 6.4, distanceMeters: 15_000 }),
                candidate({ id: 'perto', price: 6.45, distanceMeters: 500 }),
            ],
            { liters: 5, kmPerLiter: 10 },
            TODAY,
        );
        // longe: 32,00 + 3 l × 6,40 = 51,20 · perto: 32,25 + 0,1 l × 6,45 = 32,90
        expect(items.map((i) => i.id)).toEqual(['perto', 'longe']);
    });

    it('calcula a economia em relação ao posto com preço mais próximo', () => {
        const result = service.rank(
            [
                candidate({ id: 'perto', price: 7, distanceMeters: 300 }),
                candidate({ id: 'barato', price: 6.2, distanceMeters: 2000 }),
            ],
            params,
            TODAY,
        );
        expect(result.reference?.id).toBe('perto');
        expect(result.items[0]).toMatchObject({ id: 'barato', rank: 1 });
        expect(result.items[0]!.savings).toBeGreaterThan(7);
        expect(result.items[1]).toMatchObject({ id: 'perto', savings: 0 });
    });

    it('descarta preço com mais de 15 dias e marca a confiança', () => {
        const { items } = service.rank(
            [
                candidate({ id: 'velho', collectedOn: '2026-11-10' }),
                candidate({ id: 'semana', collectedOn: '2026-11-25' }),
                candidate({ id: 'quinzena', collectedOn: '2026-11-20' }),
            ],
            params,
            TODAY,
        );
        expect(items.map((i) => [i.id, i.confidence])).toEqual(
            expect.arrayContaining([
                ['semana', 'alta'],
                ['quinzena', 'media'],
            ]),
        );
        expect(items.find((i) => i.id === 'velho')).toBeUndefined();
    });

    it('sem candidatos, sem referência', () => {
        expect(service.rank([], params, TODAY)).toEqual({ params, reference: null, items: [] });
    });
});

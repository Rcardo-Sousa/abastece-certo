import type { INestApplicationContext } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AnpImportDomainModule } from '#domain/anp-import/anp-import-domain.module.js';
import { AnpImportDomainService } from '#domain/anp-import/anp-import-domain.service.js';
import type { AnpPriceRow } from '#lib/gateways/anp/anp-prices-csv.js';
import { FuelEnum } from '#lib/model/enums/fuel.enum.js';
import { StationRepository } from '#lib/model/repositories/station.repository.js';
import { CustomCacheModule } from '#lib/shared/custom-cache/custom-cache.module.js';

/** Usa um CNPJ fictício e apaga no fim (os preços vão junto, em cascata). */
describe('anp-import > AnpImportDomainService.savePrices', () => {
    const CNPJ = '00000000000191';
    let app: INestApplicationContext;
    let stations: StationRepository;

    beforeAll(async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [CustomCacheModule, AnpImportDomainModule],
        }).compile();
        app = await moduleRef.init();
        stations = app.get(StationRepository);
        await stations.delete({ cnpj: CNPJ });
        await stations.query(
            `INSERT INTO stations (source, cnpj, name, location)
             VALUES ('anp', $1, 'Posto de teste', ST_SetSRID(ST_MakePoint(-57.5, -15.0), 4326)::geography)`,
            [CNPJ],
        );
    });

    afterAll(async () => {
        await stations?.delete({ cnpj: CNPJ });
        await app?.close();
    });

    it('Job | reimporta o mesmo CSV | espera não duplicar preços', async () => {
        const rows: AnpPriceRow[] = [
            { cnpj: CNPJ, fuel: FuelEnum.GASOLINA, value: 6.49, collectedOn: '2026-11-25' },
            { cnpj: CNPJ, fuel: FuelEnum.ETANOL, value: 4.59, collectedOn: '2026-11-25' },
            { cnpj: '11111111000111', fuel: FuelEnum.GASOLINA, value: 6.0, collectedOn: '2026-11-25' },
        ];
        const importer = app.get(AnpImportDomainService);

        const first = await importer.savePrices(rows);
        const second = await importer.savePrices(rows);

        expect(first).toEqual({ rows: 3, inserted: 2, unknownCnpjs: 1 });
        expect(second.inserted).toBe(0);
    });
});

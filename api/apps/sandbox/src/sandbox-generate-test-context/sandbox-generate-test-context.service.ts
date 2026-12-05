import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { StationRepository } from '#lib/model/repositories/station.repository.js';
import { SandboxGenerateTestContext } from './sandbox-generate-test-context.js';
import type { SandboxGenerateTestContextDto } from './sandbox-generate-test-context.dto.js';

/** Prefixo do `osm_ref` dos postos de teste: só eles podem ser apagados pelo sandbox. */
export const SANDBOX_OSM_REF_PREFIX = 'sandbox/';

@Injectable()
export class SandboxGenerateTestContextService extends BaseService {
    constructor(private readonly stationRepository: StationRepository) {
        super();
    }

    /**
     * Cria um posto de teste num ponto aleatório perto de (lat, lng), para cada
     * system test ter o seu e não interferir nos outros.
     */
    async execute({ lat = -15.0, lng = -57.5 }: SandboxGenerateTestContextDto): Promise<SandboxGenerateTestContext> {
        const code = randomUUID().slice(0, 8);
        const name = `Posto de teste ${code}`;
        const point = { lat: lat + (Math.random() - 0.5) / 100, lng: lng + (Math.random() - 0.5) / 100 };
        const [station] = await this.stationRepository.query(
            `INSERT INTO stations (osm_ref, name, brand, location)
             VALUES ($1, $2, 'Teste', ST_SetSRID(ST_MakePoint($3, $4), 4326)::geography)
             RETURNING id`,
            [`${SANDBOX_OSM_REF_PREFIX}${code}`, name, point.lng, point.lat],
        );

        return plainToInstance(
            SandboxGenerateTestContext,
            { stationId: station.id, name, ...point },
            { excludeExtraneousValues: true },
        );
    }
}

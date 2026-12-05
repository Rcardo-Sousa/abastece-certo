import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { Like } from 'typeorm';
import { BaseService } from '#lib/@base/base.service.js';
import { StationRepository } from '#lib/model/repositories/station.repository.js';
import { SANDBOX_OSM_REF_PREFIX } from '../sandbox-generate-test-context/sandbox-generate-test-context.service.js';
import { SandboxCleanTestContext } from './sandbox-clean-test-context.js';
import type { SandboxCleanTestContextDto } from './sandbox-clean-test-context.dto.js';

@Injectable()
export class SandboxCleanTestContextService extends BaseService {
    constructor(private readonly stationRepository: StationRepository) {
        super();
    }

    /** Apaga o posto de teste (preços e avaliações vão junto, em cascata). Posto real nunca. */
    async execute({ stationId }: SandboxCleanTestContextDto): Promise<SandboxCleanTestContext> {
        const { affected } = await this.stationRepository.delete({
            id: stationId,
            osmRef: Like(`${SANDBOX_OSM_REF_PREFIX}%`),
        });
        if (!affected) this.notFoundThrow('STATION_NOT_FOUND');

        return plainToInstance(SandboxCleanTestContext, { success: true }, { excludeExtraneousValues: true });
    }
}

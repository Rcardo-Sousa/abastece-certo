import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { StationDomainService } from '#domain/station/station-domain.service.js';
import { StationsItem } from './stations.js';
import type { StationsDto } from './stations.dto.js';

@Injectable()
export class StationsService extends BaseService {
    constructor(private readonly stationDomainService: StationDomainService) {
        super();
    }

    /** Postos dentro do raio, do mais próximo para o mais distante. */
    async execute(payload: StationsDto): Promise<StationsItem[]> {
        const rows = await this.stationDomainService.findNearby(payload);
        return plainToInstance(StationsItem, rows, { excludeExtraneousValues: true });
    }
}

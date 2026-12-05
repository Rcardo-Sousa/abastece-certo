import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { isDefined } from '#lib/utils/is-defined.js';
import { StationDomainService } from '#domain/station/station-domain.service.js';
import { StationsBatchItem } from './stations-batch.js';
import type { StationsBatchDto } from './stations-batch.dto.js';

@Injectable()
export class StationsBatchService extends BaseService {
    constructor(private readonly stationDomainService: StationDomainService) {
        super();
    }

    /** Postos pelos ids (favoritos). A distância vem quando lat e lng são informados. */
    async execute({ ids, lat, lng }: StationsBatchDto): Promise<StationsBatchItem[]> {
        const origin = isDefined(lat) && isDefined(lng) ? { lat, lng } : undefined;
        const rows = await this.stationDomainService.findByIds(ids, origin);
        return plainToInstance(StationsBatchItem, rows, { excludeExtraneousValues: true });
    }
}

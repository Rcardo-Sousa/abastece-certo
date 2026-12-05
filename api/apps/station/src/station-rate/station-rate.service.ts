import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { StationRatingRepository } from '#lib/model/repositories/station-rating.repository.js';
import { StationDomainService } from '#domain/station/station-domain.service.js';
import { StationRate } from './station-rate.js';
import type { StationRateDto } from './station-rate.dto.js';

@Injectable()
export class StationRateService extends BaseService {
    constructor(
        private readonly stationRatingRepository: StationRatingRepository,
        private readonly stationDomainService: StationDomainService,
    ) {
        super();
    }

    /** Registra uma avaliação e devolve o novo resumo do posto. */
    async execute(stationId: string, { stars }: StationRateDto): Promise<StationRate> {
        if (!(await this.stationDomainService.exists(stationId))) this.notFoundThrow('STATION_NOT_FOUND');

        await this.stationRatingRepository.insert({ station: { id: stationId }, stars });

        const summary = await this.stationRatingRepository
            .createQueryBuilder('rating')
            .select('round(avg(rating.stars), 1)::float', 'average')
            .addSelect('count(*)::int', 'count')
            .where('rating.station_id = :stationId', { stationId })
            .getRawOne();

        return plainToInstance(StationRate, summary ?? { average: null, count: 0 }, { excludeExtraneousValues: true });
    }
}

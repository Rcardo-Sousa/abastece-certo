import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { StationRepository } from '#lib/model/repositories/station.repository.js';
import { escapeLike } from '#lib/utils/escape-like.js';
import { StationsSearchItem } from './stations-search.js';
import type { StationsSearchDto } from './stations-search.dto.js';

const SEARCH_LIMIT = 8;

@Injectable()
export class StationsSearchService extends BaseService {
    constructor(private readonly stationRepository: StationRepository) {
        super();
    }

    /** Busca por nome, bandeira, endereço ou cidade, sem diferenciar acento ou caixa. */
    async execute({ q }: StationsSearchDto): Promise<StationsSearchItem[]> {
        const rows = await this.stationRepository
            .createQueryBuilder('station')
            .select('station.id', 'id')
            .addSelect('station.name', 'name')
            .addSelect('station.brand', 'brand')
            .addSelect('station.address', 'address')
            .addSelect('station.city', 'city')
            .addSelect('ST_Y(station.location::geometry)', 'lat')
            .addSelect('ST_X(station.location::geometry)', 'lng')
            .where(
                `unaccent(concat_ws(' ', station.name, station.brand, station.address, station.city)) ILIKE unaccent(:text)`,
                { text: `%${escapeLike(q)}%` },
            )
            .orderBy('station.name', 'ASC', 'NULLS LAST')
            .limit(SEARCH_LIMIT)
            .getRawMany();

        return plainToInstance(StationsSearchItem, rows, { excludeExtraneousValues: true });
    }
}

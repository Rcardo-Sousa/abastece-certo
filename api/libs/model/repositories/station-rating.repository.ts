import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { StationRating } from '../entities/station-rating.entity.js';

@Injectable()
export class StationRatingRepository extends Repository<StationRating> {
    constructor(public dataSource: DataSource) {
        super(StationRating, dataSource.createEntityManager());
    }
}

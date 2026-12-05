import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Station } from '../entities/station.entity.js';

@Injectable()
export class StationRepository extends Repository<Station> {
    constructor(public dataSource: DataSource) {
        super(Station, dataSource.createEntityManager());
    }
}

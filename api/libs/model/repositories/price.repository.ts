import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Price } from '../entities/price.entity.js';

@Injectable()
export class PriceRepository extends Repository<Price> {
    constructor(public dataSource: DataSource) {
        super(Price, dataSource.createEntityManager());
    }
}

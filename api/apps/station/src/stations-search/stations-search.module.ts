import { Module } from '@nestjs/common';
import { ModelModule } from '#lib/model/model.module.js';
import { StationsSearchController } from './stations-search.controller.js';
import { StationsSearchService } from './stations-search.service.js';

@Module({
    imports: [ModelModule],
    controllers: [StationsSearchController],
    providers: [StationsSearchService],
})
export class StationsSearchModule {}

import { Module } from '@nestjs/common';
import { ModelModule } from '#lib/model/model.module.js';
import { PriceCacheDomainModule } from '#domain/price-cache/price-cache-domain.module.js';
import { RankingDomainModule } from '#domain/ranking/ranking-domain.module.js';
import { RankingController } from './ranking.controller.js';
import { RankingService } from './ranking.service.js';

@Module({
    imports: [ModelModule, PriceCacheDomainModule, RankingDomainModule],
    controllers: [RankingController],
    providers: [RankingService],
})
export class RankingApiModule {}

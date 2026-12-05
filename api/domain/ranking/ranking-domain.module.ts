import { Module } from '@nestjs/common';
import { RankingDomainService } from './ranking-domain.service.js';

@Module({
    providers: [RankingDomainService],
    exports: [RankingDomainService],
})
export class RankingDomainModule {}

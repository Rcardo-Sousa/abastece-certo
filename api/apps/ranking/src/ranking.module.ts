import { Module } from '@nestjs/common';
import { RankingApiModule } from './ranking/ranking.module.js';

/** Ranking pelo custo real. */
@Module({
    imports: [RankingApiModule],
})
export class RankingModule {}

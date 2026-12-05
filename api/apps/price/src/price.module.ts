import { Module } from '@nestjs/common';
import { PriceAveragesModule } from './price-averages/price-averages.module.js';
import { PriceDropsModule } from './price-drops/price-drops.module.js';
import { PriceHistoryModule } from './price-history/price-history.module.js';

/** Preços agregados: média da região, histórico semanal e quedas. */
@Module({
    imports: [PriceAveragesModule, PriceHistoryModule, PriceDropsModule],
})
export class PriceModule {}

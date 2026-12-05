import { Module } from '@nestjs/common';
import { StationCompareModule } from './station-compare/station-compare.module.js';
import { StationHistoryModule } from './station-history/station-history.module.js';
import { StationPriceReportModule } from './station-price-report/station-price-report.module.js';
import { StationRateModule } from './station-rate/station-rate.module.js';
import { StationsBatchModule } from './stations-batch/stations-batch.module.js';
import { StationsSearchModule } from './stations-search/stations-search.module.js';
import { StationsModule } from './stations/stations.module.js';

/** Postos: mapa, favoritos, busca, detalhe e envios dos motoristas. */
@Module({
    imports: [
        StationsModule,
        StationsBatchModule,
        StationsSearchModule,
        StationHistoryModule,
        StationCompareModule,
        StationPriceReportModule,
        StationRateModule,
    ],
})
export class StationModule {}

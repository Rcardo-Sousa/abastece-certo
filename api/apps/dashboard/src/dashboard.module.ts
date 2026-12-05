import { Module } from '@nestjs/common';
import { DashboardStationsModule } from './dashboard-stations/dashboard-stations.module.js';
import { DashboardApiModule } from './dashboard/dashboard.module.js';

/** Painel de preços: resumo, gráficos e tabela de postos. */
@Module({
    imports: [DashboardApiModule, DashboardStationsModule],
})
export class DashboardModule {}

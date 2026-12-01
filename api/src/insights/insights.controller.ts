import { Controller, Get, NotFoundException, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { parseEnumParam, parseNumberParam } from '../common/query.js';
import { FUELS } from '../prices/fuels.js';
import {
  parseInsightsFilter,
  parseOptionalIds,
  parseRankingQuery,
  parseTableQuery,
} from './insights-query.js';
import { InsightsService } from './insights.service.js';

/** Ranking, comparação, médias, histórico e painel: tudo que depende de agregar preços. */
@Controller()
export class InsightsController {
  constructor(private readonly insights: InsightsService) {}

  /** GET /api/ranking?lat&lng&radius&fuel&liters&kmPerLiter */
  @Get('ranking')
  ranking(@Query() query: Record<string, unknown>) {
    return this.insights.ranking(parseRankingQuery(query));
  }

  /** GET /api/stations/:id/compare?fuel=gasolina&radius=3000 */
  @Get('stations/:id/compare')
  async compare(@Param('id', new ParseUUIDPipe()) id: string, @Query() query: Record<string, unknown>) {
    const comparison = await this.insights.compare(
      id,
      parseEnumParam(query.fuel, 'fuel', FUELS, 'gasolina'),
      parseNumberParam(query.radius, 'radius', 500, 20_000, 3_000),
    );
    if (!comparison) throw new NotFoundException('Sem preço recente deste combustível neste posto.');
    return comparison;
  }

  /** GET /api/prices/averages — média da região por combustível. */
  @Get('prices/averages')
  averages() {
    return this.insights.averages();
  }

  /** GET /api/prices/history?days&city&fuel&stationId — média semanal. */
  @Get('prices/history')
  history(@Query() query: Record<string, unknown>) {
    return this.insights.history(parseInsightsFilter(query));
  }

  /** GET /api/prices/drops?days&city&fuel&ids — quedas de preço recentes. */
  @Get('prices/drops')
  drops(@Query() query: Record<string, unknown>) {
    return this.insights.drops(parseInsightsFilter(query), parseOptionalIds(query.ids), 20);
  }

  /** GET /api/dashboard?days&city&fuel */
  @Get('dashboard')
  dashboard(@Query() query: Record<string, unknown>) {
    return this.insights.dashboard(parseInsightsFilter(query));
  }

  /** GET /api/dashboard/stations?days&city&fuel&page&sort */
  @Get('dashboard/stations')
  stationsTable(@Query() query: Record<string, unknown>) {
    return this.insights.stationsTable(parseTableQuery(query));
  }
}

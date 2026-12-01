import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { parseNumberParam, parseUuidList } from '../common/query.js';
import { parseReportPrice } from '../prices/report-price.js';
import { parseNearbyQuery } from './nearby-query.js';
import { parseRating } from './rating.js';
import type { PricePoint, StationDetail, StationPrice, StationRating, StationSummary } from './station.types.js';
import { StationsService } from './stations.service.js';

@Controller('stations')
export class StationsController {
  constructor(private readonly stations: StationsService) {}

  /** GET /api/stations?lat=-15.6&lng=-56.09&radius=5000 */
  @Get()
  findNearby(@Query() query: Record<string, unknown>): Promise<StationDetail[]> {
    return this.stations.findNearby(parseNearbyQuery(query));
  }

  /** GET /api/stations/batch?ids=a,b&lat&lng — favoritos (a posição é opcional, para a distância). */
  @Get('batch')
  batch(@Query() query: Record<string, unknown>): Promise<StationDetail[]> {
    const ids = parseUuidList(query.ids, 'ids', 50);
    const origin =
      query.lat !== undefined && query.lng !== undefined
        ? {
            lat: parseNumberParam(query.lat, 'lat', -90, 90),
            lng: parseNumberParam(query.lng, 'lng', -180, 180),
          }
        : undefined;
    return this.stations.findByIds(ids, origin);
  }

  /** GET /api/stations/search?q=shell — por nome, bandeira, endereço ou cidade. */
  @Get('search')
  search(@Query('q') q: unknown): Promise<StationSummary[]> {
    const text = typeof q === 'string' ? q.trim() : '';
    if (text.length < 2 || text.length > 80) {
      throw new BadRequestException('Parâmetro "q" deve ter de 2 a 80 caracteres.');
    }
    return this.stations.search(text);
  }

  /** GET /api/stations/:id/history?days=180 — todos os preços do posto no período. */
  @Get(':id/history')
  async history(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query('days') days: unknown,
  ): Promise<PricePoint[]> {
    const points = await this.stations.history(id, parseNumberParam(days, 'days', 7, 365, 180));
    if (!points) throw new NotFoundException('Posto não encontrado.');
    return points;
  }

  /** POST /api/stations/:id/prices  { "fuel": "gasolina", "value": 6.49 } */
  @Post(':id/prices')
  @HttpCode(201)
  @UseGuards(ThrottlerGuard)
  async reportPrice(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: unknown,
  ): Promise<StationPrice> {
    const price = await this.stations.reportPrice(id, parseReportPrice(body));
    if (!price) throw new NotFoundException('Posto não encontrado.');
    return price;
  }

  /** POST /api/stations/:id/ratings  { "stars": 4 } */
  @Post(':id/ratings')
  @HttpCode(201)
  @UseGuards(ThrottlerGuard)
  async rate(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: unknown,
  ): Promise<StationRating> {
    const rating = await this.stations.rateStation(id, parseRating(body).stars);
    if (!rating) throw new NotFoundException('Posto não encontrado.');
    return rating;
  }
}

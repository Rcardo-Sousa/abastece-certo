import { Price } from './entities/price.entity.js';
import { StationRating } from './entities/station-rating.entity.js';
import { Station } from './entities/station.entity.js';

/** Todas as entities registradas no TypeORM. Entity nova entra aqui. */
export const ENTITIES = [Station, Price, StationRating];

import { PriceRepository } from './repositories/price.repository.js';
import { StationRatingRepository } from './repositories/station-rating.repository.js';
import { StationRepository } from './repositories/station.repository.js';

/** Todos os repositories, injetáveis em qualquer módulo que importe o ModelModule. */
export const REPOSITORIES = [StationRepository, PriceRepository, StationRatingRepository];

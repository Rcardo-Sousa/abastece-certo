import { EnablePostgis1764547200000 } from './migrations/1764547200000-EnablePostgis.js';
import { CreateStations1764633600000 } from './migrations/1764633600000-CreateStations.js';
import { CreatePrices1764720000000 } from './migrations/1764720000000-CreatePrices.js';
import { CreateRatings1764806400000 } from './migrations/1764806400000-CreateRatings.js';
import { EnableUnaccent1764892800000 } from './migrations/1764892800000-EnableUnaccent.js';

/** Todas as migrations, em ordem. Migration nova entra no fim desta lista. */
export const MIGRATIONS = [
    EnablePostgis1764547200000,
    CreateStations1764633600000,
    CreatePrices1764720000000,
    CreateRatings1764806400000,
    EnableUnaccent1764892800000,
];

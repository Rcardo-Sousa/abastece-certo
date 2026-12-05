/**
 * Último preço de cada posto/combustível no período, já filtrado.
 * Parâmetros: $1 dias, $2 cidade (ou nulo), $3 combustível (ou nulo).
 * Usado como subconsulta: `WITH latest AS (${LATEST_PRICE_IN_PERIOD_SQL})`.
 */
export const LATEST_PRICE_IN_PERIOD_SQL = `
  SELECT DISTINCT ON (p.station_id, p.fuel)
         p.station_id, p.fuel, p.value::float AS value, p.collected_on, p.source
    FROM prices p
    JOIN stations s ON s.id = p.station_id
   WHERE p.collected_on >= current_date - $1::int
     AND ($2::text IS NULL OR s.city = $2)
     AND ($3::text IS NULL OR p.fuel = $3)
   ORDER BY p.station_id, p.fuel, p.collected_on DESC, p.created_at DESC`;

import { BadRequestException } from '@nestjs/common';
import { type Fuel, FUELS, MAX_PRICE, MIN_PRICE } from './fuels.js';

export interface ReportPriceInput {
  fuel: Fuel;
  value: number;
}

/** Valida o corpo de POST /stations/:id/prices: { fuel, value }. */
export function parseReportPrice(body: unknown): ReportPriceInput {
  const { fuel, value } = (body ?? {}) as Record<string, unknown>;

  if (typeof fuel !== 'string' || !(FUELS as readonly string[]).includes(fuel)) {
    throw new BadRequestException(`"fuel" deve ser um de: ${FUELS.join(', ')}.`);
  }
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < MIN_PRICE ||
    value > MAX_PRICE
  ) {
    throw new BadRequestException(
      `"value" deve ser um número entre ${MIN_PRICE} e ${MAX_PRICE}.`,
    );
  }
  // A coluna guarda 3 casas (bombas mostram R$ 6,499).
  return { fuel: fuel as Fuel, value: Math.round(value * 1000) / 1000 };
}

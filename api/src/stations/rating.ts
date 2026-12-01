import { BadRequestException } from '@nestjs/common';

/** Valida o corpo de POST /stations/:id/ratings: { stars: 1 a 5 }. */
export function parseRating(body: unknown): { stars: number } {
  const { stars } = (body ?? {}) as Record<string, unknown>;
  if (typeof stars !== 'number' || !Number.isInteger(stars) || stars < 1 || stars > 5) {
    throw new BadRequestException('"stars" deve ser um número inteiro de 1 a 5.');
  }
  return { stars };
}

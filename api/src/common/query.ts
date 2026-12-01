import { BadRequestException } from '@nestjs/common';

/** Número de query string dentro de [min, max]; usa `fallback` quando o parâmetro não vem. */
export function parseNumberParam(
  raw: unknown,
  name: string,
  min: number,
  max: number,
  fallback?: number,
): number {
  if ((raw === undefined || raw === '') && fallback !== undefined) return fallback;
  const value = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : NaN;
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new BadRequestException(`Parâmetro "${name}" deve ser um número entre ${min} e ${max}.`);
  }
  return value;
}

/** Valor de uma lista fechada; usa `fallback` quando o parâmetro não vem. */
export function parseEnumParam<T extends string>(
  raw: unknown,
  name: string,
  allowed: readonly T[],
  fallback?: T,
): T {
  if ((raw === undefined || raw === '') && fallback !== undefined) return fallback;
  if (typeof raw !== 'string' || !(allowed as readonly string[]).includes(raw)) {
    throw new BadRequestException(`Parâmetro "${name}" deve ser um de: ${allowed.join(', ')}.`);
  }
  return raw as T;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** "uuid,uuid" → lista de UUIDs válidos (até `max`). */
export function parseUuidList(raw: unknown, name: string, max: number): string[] {
  const ids = (typeof raw === 'string' ? raw : '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  if (ids.length === 0 || ids.length > max || !ids.every((id) => UUID.test(id))) {
    throw new BadRequestException(`Parâmetro "${name}" deve ter de 1 a ${max} ids separados por vírgula.`);
  }
  return ids;
}

/** UUID opcional (ex.: filtro por posto). */
export function parseOptionalUuid(raw: unknown, name: string): string | undefined {
  if (raw === undefined || raw === '') return undefined;
  if (typeof raw !== 'string' || !UUID.test(raw)) {
    throw new BadRequestException(`Parâmetro "${name}" deve ser um id de posto válido.`);
  }
  return raw;
}

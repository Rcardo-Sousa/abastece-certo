import { BadRequestException } from '@nestjs/common';
import { DEFAULT_RADIUS_METERS, parseNearbyQuery } from './nearby-query.js';

describe('parseNearbyQuery', () => {
  it('converte lat, lng e radius', () => {
    expect(
      parseNearbyQuery({ lat: '-15.6', lng: '-56.09', radius: '3000' }),
    ).toEqual({ lat: -15.6, lng: -56.09, radius: 3000 });
  });

  it('usa o raio padrão quando radius não vem', () => {
    expect(parseNearbyQuery({ lat: '-15.6', lng: '-56.09' }).radius).toBe(
      DEFAULT_RADIUS_METERS,
    );
  });

  it.each([
    [{ lng: '-56' }, 'lat'],
    [{ lat: 'abc', lng: '-56' }, 'lat'],
    [{ lat: '-91', lng: '-56' }, 'lat'],
    [{ lat: '-15', lng: '' }, 'lng'],
    [{ lat: '-15', lng: '-56', radius: '50' }, 'radius'],
    [{ lat: '-15', lng: '-56', radius: '999999' }, 'radius'],
  ])('rejeita %j (parâmetro %s)', (query, param) => {
    expect(() => parseNearbyQuery(query)).toThrow(BadRequestException);
    expect(() => parseNearbyQuery(query)).toThrow(`"${param}"`);
  });
});

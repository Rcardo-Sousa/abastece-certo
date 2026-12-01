import { describe, expect, it } from 'vitest'

import {
  ageInDays,
  compareToAverage,
  distanceBetween,
  formatDistance,
  formatMoney,
  formatPrice,
  formatRating,
  hasRecentPrice,
  isStale,
  isSuspicious,
  parsePriceInput,
  priceAge,
  priceFor,
  routeLinks,
  stationLabel,
} from '../format'
import type { StationPrice } from '../types'

const NOW = new Date(2026, 10, 30, 12, 0) // 30/11/2026 12:00

function price(overrides: Partial<StationPrice> = {}): StationPrice {
  return {
    fuel: 'gasolina',
    value: 6.49,
    source: 'anp',
    collectedOn: '2026-11-25',
    createdAt: '2026-11-30T10:00:00',
    ...overrides,
  }
}

describe('formatação', () => {
  it('formatPrice usa reais com 2 ou 3 casas e /m³ no GNV', () => {
    expect(formatPrice(6.49)).toBe('R$ 6,49')
    expect(formatPrice(6.499)).toBe('R$ 6,499')
    expect(formatPrice(3.99, 'gnv')).toBe('R$ 3,99/m³')
    expect(formatMoney(66.3)).toBe('R$ 66,30')
  })

  it('formatDistance mostra metros ou quilômetros', () => {
    expect(formatDistance(850)).toBe('850 m')
    expect(formatDistance(1234)).toBe('1,2 km')
  })

  it('priceAge diz a origem e a idade', () => {
    expect(priceAge(price(), NOW)).toBe('ANP, coleta de 25/11')
    expect(priceAge(price({ source: 'driver', createdAt: '2026-11-30T10:00:00' }), NOW)).toBe('motorista, há 2 h')
    expect(priceAge(price({ source: 'driver', createdAt: '2026-11-30T11:45:00' }), NOW)).toBe('motorista, há 15 min')
  })

  it('stationLabel usa nome, bandeira ou genérico', () => {
    expect(stationLabel({ name: 'Posto Papai', brand: 'Shell' })).toBe('Posto Papai')
    expect(stationLabel({ name: null, brand: 'independent' })).toBe('Bandeira branca')
    expect(stationLabel({ name: null, brand: null })).toBe('Posto sem nome')
  })

  it('formatRating mostra média e quantidade', () => {
    expect(formatRating({ average: 4.5, count: 12 })).toBe('4,5 · 12 avaliações')
    expect(formatRating({ average: 4, count: 1 })).toBe('4,0 · 1 avaliação')
    expect(formatRating({ average: null, count: 0 })).toBe('Sem avaliações ainda')
  })
})

describe('idade e validade do preço', () => {
  it('isStale marca preço com mais de 15 dias', () => {
    expect(ageInDays('2026-11-23', NOW)).toBe(7)
    expect(isStale({ collectedOn: '2026-11-15' }, NOW)).toBe(false)
    expect(isStale({ collectedOn: '2026-11-14' }, NOW)).toBe(true)
  })

  it('priceFor e hasRecentPrice ignoram preços antigos', () => {
    const station = { prices: [price(), price({ fuel: 'etanol', collectedOn: '2026-11-01' })] }
    expect(priceFor(station, 'gasolina', NOW)?.value).toBe(6.49)
    expect(priceFor(station, 'etanol', NOW)).toBeNull()
    expect(hasRecentPrice({ prices: [price({ collectedOn: '2026-11-01' })] }, NOW)).toBe(false)
  })
})

describe('média e entrada de preço', () => {
  it('compareToAverage diz quanto está abaixo ou acima', () => {
    expect(compareToAverage(6.74, 6.9)).toBe('R$ 0,16 abaixo da média')
    expect(compareToAverage(7.0, 6.9)).toBe('R$ 0,10 acima da média')
    expect(compareToAverage(6.9, 6.9)).toBe('na média')
    expect(compareToAverage(6.9, undefined)).toBeNull()
  })

  it('isSuspicious pega valor mais de 20% longe da média', () => {
    expect(isSuspicious(6.99, 6.9)).toBe(false)
    expect(isSuspicious(9.49, 6.9)).toBe(true)
    expect(isSuspicious(9.49, undefined)).toBe(false)
  })

  it('parsePriceInput aceita vírgula, ponto e "R$"', () => {
    expect(parsePriceInput('6,49')).toBe(6.49)
    expect(parsePriceInput('6.499')).toBe(6.499)
    expect(parsePriceInput('R$ 4,59')).toBe(4.59)
    expect(parsePriceInput('64,9')).toBeNull()
    expect(parsePriceInput('abc')).toBeNull()
  })
})

describe('mapa', () => {
  it('distanceBetween mede ~111 km por grau de latitude', () => {
    expect(Math.round(distanceBetween({ lat: 0, lng: 0 }, { lat: 1, lng: 0 }) / 1000)).toBe(111)
  })

  it('routeLinks abre Google Maps e Waze no destino', () => {
    const links = routeLinks(-15.6, -56.1)
    expect(links.google).toContain('destination=-15.6,-56.1')
    expect(links.waze).toContain('ll=-15.6,-56.1')
  })
})

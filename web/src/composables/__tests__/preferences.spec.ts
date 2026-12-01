import { nextTick } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'

describe('preferências salvas no aparelho', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('favoritos: salvar, remover e lembrar na próxima visita', async () => {
    const { useFavorites } = await import('../preferences')
    const favorites = useFavorites()

    favorites.toggle('a')
    favorites.toggle('b')
    expect(favorites.ids.value).toEqual(['b', 'a'])
    favorites.toggle('a')
    expect(favorites.isFavorite('a')).toBe(false)
    await nextTick()
    expect(JSON.parse(localStorage.getItem('ac:favorites') ?? '[]')).toEqual(['b'])

    vi.resetModules()
    const again = (await import('../preferences')).useFavorites()
    expect(again.ids.value).toEqual(['b'])
  })

  it('descarta valor corrompido e volta ao padrão', async () => {
    localStorage.setItem('ac:vehicle', JSON.stringify({ kind: 'avião', kmPerLiter: -1 }))
    localStorage.setItem('ac:fuel', '"querosene"')
    const { useVehicle, useFuel, VEHICLE_PRESETS } = await import('../preferences')
    expect(useVehicle().value).toEqual(VEHICLE_PRESETS.moto)
    expect(useFuel().value).toBe('gasolina')
  })
})

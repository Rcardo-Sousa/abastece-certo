import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import useUserFavoritesStore from '~/stores/user/user-favorites.store'
import useUserPreferencesStore from '~/stores/user/user-preferences.store'

/** Preferências e favoritos ficam no aparelho (localStorage), sem login. */
describe('stores do usuário', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('favoritos: salvar, remover e lembrar na próxima visita', async () => {
    const favorites = useUserFavoritesStore()
    favorites.toggle('a')
    favorites.toggle('b')
    expect(favorites.ids).toEqual(['b', 'a'])
    favorites.toggle('a')
    expect(favorites.isFavorite('a')).toBe(false)
    await nextTick()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.favorites) ?? '[]')).toEqual(['b'])

    setActivePinia(createPinia()) // "nova visita"
    expect(useUserFavoritesStore().ids).toEqual(['b'])
  })

  it('descarta valor corrompido e volta ao padrão', () => {
    localStorage.setItem(STORAGE_KEYS.vehicle, JSON.stringify({ kind: 'avião', kmPerLiter: -1 }))
    localStorage.setItem(STORAGE_KEYS.fuel, '"querosene"')
    const preferences = useUserPreferencesStore()
    expect(preferences.vehicle).toEqual(VEHICLE_PRESETS[VehicleKindEnum.MOTO])
    expect(preferences.fuel).toBe(FuelEnum.GASOLINA)
  })

  it('veículo: trocar o tipo usa o padrão; valores fora do limite são ignorados', () => {
    const preferences = useUserPreferencesStore()
    preferences.setVehicleKind(VehicleKindEnum.CARRO)
    expect(preferences.vehicle.kmPerLiter).toBe(11)
    preferences.setVehicleField('kmPerLiter', 500)
    expect(preferences.vehicle.kmPerLiter).toBe(11)
    preferences.setVehicleField('liters', 40)
    expect(preferences.vehicle.liters).toBe(40)
  })
})

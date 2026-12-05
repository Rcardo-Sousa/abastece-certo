import { acceptHMRUpdate, defineStore } from 'pinia'
import type { Vehicle } from '~/types/vehicle'

const isFuel = (value: unknown): value is FuelEnum => FUEL_ORDER.includes(value as FuelEnum)

const isVehicle = (value: unknown): value is Vehicle => {
  const v = value as Vehicle
  return (
    typeof v === 'object' &&
    v !== null &&
    Object.values(VehicleKindEnum).includes(v.kind) &&
    typeof v.kmPerLiter === 'number' &&
    v.kmPerLiter >= VEHICLE_LIMITS.kmPerLiter.min &&
    v.kmPerLiter <= VEHICLE_LIMITS.kmPerLiter.max &&
    typeof v.liters === 'number' &&
    v.liters >= VEHICLE_LIMITS.liters.min &&
    v.liters <= VEHICLE_LIMITS.liters.max
  )
}

/**
 * Preferências do motorista, salvas no aparelho:
 * o combustível escolhido (vale para mapa, ranking, favoritos e painel) e o veículo.
 */
const useUserPreferencesStore = defineStore('useUserPreferencesStore', () => {
  const fuel = usePersistedRef<FuelEnum>(STORAGE_KEYS.fuel, FuelEnum.GASOLINA, isFuel)
  const vehicle = usePersistedRef<Vehicle>(STORAGE_KEYS.vehicle, VEHICLE_PRESETS[VehicleKindEnum.MOTO], isVehicle)

  function setFuel(next: FuelEnum) {
    fuel.value = next
  }

  /** Troca moto/carro: volta para o consumo padrão do tipo. */
  function setVehicleKind(kind: VehicleKindEnum) {
    vehicle.value = { ...VEHICLE_PRESETS[kind] }
  }

  /** Atualiza consumo ou litros, ignorando valores fora dos limites. */
  function setVehicleField(field: 'kmPerLiter' | 'liters', value: number) {
    const { min, max } = VEHICLE_LIMITS[field]
    if (Number.isFinite(value) && value >= min && value <= max) {
      vehicle.value = { ...vehicle.value, [field]: value }
    }
  }

  return { fuel, vehicle, setFuel, setVehicleKind, setVehicleField }
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useUserPreferencesStore, import.meta.hot))

export default useUserPreferencesStore

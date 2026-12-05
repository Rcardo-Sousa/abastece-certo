/** Veículo do motorista: entra no custo real do ranking. */
export interface Vehicle {
  kind: VehicleKindEnum
  /** Consumo do veículo (km por litro). */
  kmPerLiter: number
  /** Quanto costuma abastecer por vez (litros). */
  liters: number
}

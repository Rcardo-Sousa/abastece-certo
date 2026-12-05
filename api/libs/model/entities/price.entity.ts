import { Check, Column, Entity, Index, JoinColumn, ManyToOne, type Relation, Unique } from 'typeorm';
import { FuelEnum } from '../enums/fuel.enum.js';
import { PriceSourceEnum } from '../enums/price-source.enum.js';
import { ColumnNumericTransformer } from '../transformers/column-numeric-transformer.js';
import { ModelEntity } from './model.entity.js';
import { Station } from './station.entity.js';

/**
 * Um preço de um combustível num posto, num dia. Um por fonte e por dia:
 * o motorista que envia de novo no mesmo dia substitui o envio anterior.
 */
@Entity({ name: 'prices' })
@Unique('prices_station_id_fuel_source_collected_on_key', ['station', 'fuel', 'source', 'collectedOn'])
// Índice (station_id, fuel, collected_on DESC) criado na migration CreatePrices; o TypeORM não mexe nele.
@Index('prices_latest_idx', { synchronize: false })
@Check('prices_fuel_check', `fuel IN ('gasolina', 'gasolina_aditivada', 'etanol', 'diesel', 'diesel_s10', 'gnv')`)
@Check('prices_value_check', 'value > 0')
@Check('prices_source_check', `source IN ('anp', 'driver')`)
export class Price extends ModelEntity {
    @ManyToOne(() => Station, (station) => station.prices, { nullable: false, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'station_id', foreignKeyConstraintName: 'prices_station_id_fkey' })
    station: Relation<Station>;

    @Column({ type: 'varchar', length: 20 })
    fuel: FuelEnum;

    /** R$ por litro (ou m³ no GNV), com 3 casas como nas bombas (R$ 6,499). */
    @Column({ type: 'numeric', precision: 6, scale: 3, transformer: new ColumnNumericTransformer() })
    value: number;

    /** Dia da coleta ("AAAA-MM-DD"). */
    @Column({ name: 'collected_on', type: 'date' })
    collectedOn: string;

    @Column({ type: 'varchar', length: 10 })
    source: PriceSourceEnum;
}

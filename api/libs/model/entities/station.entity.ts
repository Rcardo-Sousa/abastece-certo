import type { Point, Relation } from 'typeorm';
import { Check, Column, Entity, Index, OneToMany, Unique, UpdateDateColumn } from 'typeorm';
import { StationSourceEnum } from '../enums/station-source.enum.js';
import { ModelEntity } from './model.entity.js';
import { Price } from './price.entity.js';
import { StationRating } from './station-rating.entity.js';

/** Posto de combustível. A localização é geográfica (PostGIS) para buscar por raio. */
@Entity({ name: 'stations' })
@Unique('stations_osm_ref_key', ['osmRef'])
@Unique('stations_cnpj_key', ['cnpj'])
@Check('stations_source_check', `source IN ('osm', 'anp')`)
export class Station extends ModelEntity {
    /** Referência do OpenStreetMap ("node/123"); postos só da ANP não têm. */
    @Column({ name: 'osm_ref', type: 'varchar', length: 32, nullable: true })
    osmRef: string | null;

    /** CNPJ do cadastro da ANP; liga o posto aos preços da pesquisa semanal. */
    @Column({ type: 'varchar', length: 14, nullable: true })
    cnpj: string | null;

    @Column({ type: 'varchar', length: 10, default: StationSourceEnum.OSM })
    source: StationSourceEnum;

    @Column({ type: 'varchar', length: 200, nullable: true })
    name: string | null;

    @Column({ type: 'varchar', length: 100, nullable: true })
    brand: string | null;

    @Column({ type: 'varchar', length: 300, nullable: true })
    address: string | null;

    @Column({ type: 'varchar', length: 100, nullable: true })
    city: string | null;

    @Index('stations_location_idx', { spatial: true })
    @Column({ type: 'geography', spatialFeatureType: 'Point', srid: 4326 })
    location: Point;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt: Date;

    @OneToMany(() => Price, (price) => price.station)
    prices: Relation<Price[]>;

    @OneToMany(() => StationRating, (rating) => rating.station)
    ratings: Relation<StationRating[]>;
}

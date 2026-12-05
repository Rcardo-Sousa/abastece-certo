import { Check, Column, Entity, Index, JoinColumn, ManyToOne, type Relation } from 'typeorm';
import { ModelEntity } from './model.entity.js';
import { Station } from './station.entity.js';

/** Avaliação de um posto por um motorista: de 1 a 5 estrelas, sem login. */
@Entity({ name: 'station_ratings' })
@Check('station_ratings_stars_check', 'stars BETWEEN 1 AND 5')
export class StationRating extends ModelEntity {
    @Index('station_ratings_station_idx')
    @ManyToOne(() => Station, (station) => station.ratings, { nullable: false, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'station_id', foreignKeyConstraintName: 'station_ratings_station_id_fkey' })
    station: Relation<Station>;

    @Column({ type: 'smallint' })
    stars: number;
}

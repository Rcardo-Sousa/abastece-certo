import { CreateDateColumn, PrimaryGeneratedColumn } from 'typeorm';

/** Colunas que toda tabela tem: id (uuid gerado pelo banco) e data de criação. */
export abstract class ModelEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;
}

import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

/** Resultado da busca: só o necessário para mostrar e centralizar o mapa no posto. */
export class StationsSearchItem {
    @Expose()
    @ApiProperty({ format: 'uuid', example: '4083ed8b-b780-446e-9348-b60a09c12619', description: 'Id do posto.' })
    id: string;

    @Expose()
    @ApiProperty({ nullable: true, type: String, example: 'Shell Select CPA', description: 'Nome do posto.' })
    name: string | null;

    @Expose()
    @ApiProperty({ nullable: true, type: String, example: 'Shell', description: 'Bandeira (distribuidora).' })
    brand: string | null;

    @Expose()
    @ApiProperty({ nullable: true, type: String, example: 'Avenida do CPA, 1200', description: 'Endereço.' })
    address: string | null;

    @Expose()
    @ApiProperty({ nullable: true, type: String, example: 'Cuiabá', description: 'Cidade.' })
    city: string | null;

    @Expose()
    @ApiProperty({ example: -15.5612, description: 'Latitude (para centralizar o mapa no posto).' })
    lat: number;

    @Expose()
    @ApiProperty({ example: -56.0721, description: 'Longitude.' })
    lng: number;
}

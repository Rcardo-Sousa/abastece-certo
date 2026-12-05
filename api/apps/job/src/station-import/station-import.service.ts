import { Injectable, Logger } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BaseService } from '#lib/@base/base.service.js';
import { OverpassGateway } from '#lib/gateways/overpass/overpass.gateway.js';
import { StationDomainService } from '#domain/station/station-domain.service.js';
import { StationImport } from './station-import.js';

@Injectable()
export class StationImportService extends BaseService {
    private readonly logger = new Logger(StationImportService.name);

    constructor(
        private readonly overpassGateway: OverpassGateway,
        private readonly stationDomainService: StationDomainService,
    ) {
        super();
    }

    /** Postos de Cuiabá e Várzea Grande do OpenStreetMap. Pode rodar de novo: atualiza o que existe. */
    async execute(): Promise<StationImport> {
        this.logger.log('Buscando postos no OpenStreetMap (Overpass)…');
        const stations = await this.overpassGateway.fetchFuelStations();
        const count = await this.stationDomainService.upsertFromOsm(stations);
        this.logger.log(`${count} postos importados ou atualizados.`);
        return plainToInstance(StationImport, { count }, { excludeExtraneousValues: true });
    }
}

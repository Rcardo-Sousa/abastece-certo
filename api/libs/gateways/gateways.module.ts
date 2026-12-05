import { Module } from '@nestjs/common';
import { AnpGateway } from './anp/anp.gateway.js';
import { OverpassGateway } from './overpass/overpass.gateway.js';

/** Clientes de serviços externos: ANP e OpenStreetMap (Overpass). */
@Module({
    providers: [
        { provide: AnpGateway, useFactory: () => new AnpGateway() },
        { provide: OverpassGateway, useFactory: () => new OverpassGateway() },
    ],
    exports: [AnpGateway, OverpassGateway],
})
export class GatewaysModule {}

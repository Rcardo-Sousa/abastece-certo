import type { INestApplication } from '@nestjs/common';
import { customConfigBase } from '#lib/shared/custom-config/custom-config.base.js';

/** Libera o site em desenvolvimento (5173). Em produção site e API dividem o mesmo host. */
export function configCors(app: INestApplication) {
    app.enableCors({ origin: customConfigBase().base.corsOrigin });
}

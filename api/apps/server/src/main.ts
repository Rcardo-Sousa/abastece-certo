import { NestFactory } from '@nestjs/core';
import { configCors } from '#lib/config/config-cors.js';
import { configSwagger } from '#lib/config/config-swagger.js';
import { configValidationPipe } from '#lib/config/config-validation-pipe.js';
import { getAppPort } from '#lib/config/get-app-port.js';
import { customConfigBase } from '#lib/shared/custom-config/custom-config.base.js';
import { AbasteceCertoModule } from './abastece-certo.module.js';

async function bootstrap() {
    const app = await NestFactory.create(AbasteceCertoModule.register());

    app.setGlobalPrefix('api');
    configCors(app);
    configValidationPipe(app);
    if (customConfigBase().base.enableSwagger) configSwagger(app);
    app.enableShutdownHooks();

    // 0.0.0.0: o Render só enxerga a porta se escutar em todas as interfaces.
    await app.listen(getAppPort(), '0.0.0.0');
}

await bootstrap();

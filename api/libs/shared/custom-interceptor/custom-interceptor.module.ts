import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { CustomInterceptorI18n } from './custom-interceptor.i18n.js';

/** Registra o filtro de erros para a API inteira. */
@Module({
    providers: [{ provide: APP_FILTER, useClass: CustomInterceptorI18n }],
})
export class CustomInterceptorModule {}

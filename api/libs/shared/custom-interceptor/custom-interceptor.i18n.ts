import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { translate } from '../i18n/translate.js';

const VALIDATION_ERROR = 'VALIDATION_ERROR';

/**
 * Corpo único de erro da API. O service lança um código ("StationHistoryService.STATION_NOT_FOUND")
 * e aqui ele vira a mensagem em português que o site e o app mostram:
 *
 *   { exception, code, message, data, statusCode, path }
 *
 * Em erro de validação, `data` lista cada problema e `message` é o primeiro deles.
 */
@Catch(HttpException)
export class CustomInterceptorI18n implements ExceptionFilter {
    catch(exception: HttpException, host: ArgumentsHost) {
        const context = host.switchToHttp();
        const response = context.getResponse<Response>();
        const request = context.getRequest<Request>();
        const status = exception.getStatus();

        const body = exception.getResponse();
        const details = typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {};
        const code = typeof details.code === 'string' ? details.code : exception.message;
        const data = details.data;

        const message =
            code === VALIDATION_ERROR && Array.isArray(data) && typeof data[0] === 'string' ? data[0] : translate(code);

        response.status(status).json({
            exception: exception.name,
            code,
            message,
            data,
            statusCode: status,
            path: request.originalUrl ?? request.url,
        });
    }
}

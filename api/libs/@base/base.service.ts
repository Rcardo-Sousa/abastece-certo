import {
    BadRequestException,
    ConflictException,
    NotFoundException,
    UnprocessableEntityException,
} from '@nestjs/common';

/**
 * Base dos services. Cada erro de regra vira um código "NomeDoService.CODIGO"
 * (ex.: StationHistoryService.STATION_NOT_FOUND), traduzido para português pelo
 * filtro de erros a partir de `i18n/pt-BR/default.json`.
 */
export abstract class BaseService {
    protected badRequestThrow(code: string): never {
        throw new BadRequestException({ code: this.errorCode(code) });
    }

    protected notFoundThrow(code: string): never {
        throw new NotFoundException({ code: this.errorCode(code) });
    }

    protected conflictThrow(code: string): never {
        throw new ConflictException({ code: this.errorCode(code) });
    }

    protected unprocessableEntityThrow(code: string): never {
        throw new UnprocessableEntityException({ code: this.errorCode(code) });
    }

    private errorCode(code: string): string {
        return `${this.constructor.name}.${code}`;
    }
}

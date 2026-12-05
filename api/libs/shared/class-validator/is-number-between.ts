import { applyDecorators } from '@nestjs/common';
import { IsNumber, Max, Min, type ValidationArguments } from 'class-validator';

/** Número dentro de [min, max], com a mensagem que o site mostra ao motorista. */
export function IsNumberBetween(min: number, max: number, options: { integer?: boolean } = {}) {
    const message = ({ property }: ValidationArguments) =>
        `Parâmetro "${property}" deve ser um número ${options.integer ? 'inteiro ' : ''}entre ${min} e ${max}.`;
    return applyDecorators(
        IsNumber({ maxDecimalPlaces: options.integer ? 0 : undefined }, { message }),
        Min(min, { message }),
        Max(max, { message }),
    );
}

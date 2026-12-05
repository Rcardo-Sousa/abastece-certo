import messages from '../../../i18n/pt-BR/default.json' with { type: 'json' };

type Messages = { [key: string]: string | Messages };

/**
 * Traduz um código de erro para a mensagem em português de `i18n/pt-BR/default.json`.
 * "StationHistoryService.STATION_NOT_FOUND" procura em { StationHistoryService: { STATION_NOT_FOUND } }.
 * Sem tradução, devolve o próprio código (nunca uma mensagem vazia).
 */
export function translate(code: string): string {
    const dictionary = messages as Messages;
    const direct = dictionary[code];
    if (typeof direct === 'string') return direct;

    const [group, key] = code.split('.', 2);
    const nested = group && key ? dictionary[group] : undefined;
    if (nested && typeof nested === 'object' && typeof nested[key as string] === 'string') {
        return nested[key as string] as string;
    }
    return code;
}

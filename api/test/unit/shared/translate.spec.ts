import { translate } from '#lib/shared/i18n/translate.js';

describe('translate', () => {
    it('traduz o código "Service.CODIGO" pelo i18n/pt-BR/default.json', () => {
        expect(translate('StationHistoryService.STATION_NOT_FOUND')).toBe('Posto não encontrado.');
    });

    it('traduz códigos de primeiro nível', () => {
        expect(translate('VALIDATION_ERROR')).toBe('Verifique os dados enviados.');
    });

    it('sem tradução, devolve o próprio código', () => {
        expect(translate('Cannot GET /api/nada')).toBe('Cannot GET /api/nada');
    });
});

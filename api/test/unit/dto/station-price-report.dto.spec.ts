import { StationPriceReportDto } from '#apps/station/src/station-price-report/station-price-report.dto.js';
import { validateDto } from '../@helpers/validate-dto.js';

describe('StationPriceReportDto', () => {
    it('aceita combustível conhecido e valor na faixa, com até 3 casas', () => {
        const { instance, errors } = validateDto(StationPriceReportDto, { fuel: 'gasolina', value: 6.4991 });
        expect(errors).toEqual([]);
        expect(instance).toMatchObject({ fuel: 'gasolina', value: 6.499 });
    });

    it.each([
        [{ fuel: 'querosene', value: 6 }, 'fuel'],
        [{ value: 6 }, 'fuel'],
        [{ fuel: 'etanol', value: '4,59' }, 'value'],
        [{ fuel: 'etanol', value: 1.5 }, 'value'],
        [{ fuel: 'etanol', value: 64.9 }, 'value'],
    ])('rejeita %j (%s)', (body, field) => {
        const { errors } = validateDto(StationPriceReportDto, body);
        expect(errors).toHaveLength(1);
        expect(errors[0]).toContain(`"${field}"`);
    });
});

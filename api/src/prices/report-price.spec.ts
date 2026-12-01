import { BadRequestException } from '@nestjs/common';
import { parseReportPrice } from './report-price.js';

describe('parseReportPrice', () => {
  it('aceita combustível conhecido e valor na faixa, com até 3 casas', () => {
    expect(parseReportPrice({ fuel: 'gasolina', value: 6.4991 })).toEqual({
      fuel: 'gasolina',
      value: 6.499,
    });
  });

  it.each([
    [{ fuel: 'querosene', value: 6 }, 'fuel'],
    [{ value: 6 }, 'fuel'],
    [{ fuel: 'etanol', value: '4,59' }, 'value'],
    [{ fuel: 'etanol', value: 1.5 }, 'value'],
    [{ fuel: 'etanol', value: 64.9 }, 'value'],
    [null, 'fuel'],
  ])('rejeita %j (%s)', (body, field) => {
    expect(() => parseReportPrice(body)).toThrow(BadRequestException);
    expect(() => parseReportPrice(body)).toThrow(`"${field}"`);
  });
});

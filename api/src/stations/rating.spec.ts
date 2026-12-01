import { BadRequestException } from '@nestjs/common';
import { parseRating } from './rating.js';

describe('parseRating', () => {
  it('aceita de 1 a 5 estrelas', () => {
    expect(parseRating({ stars: 1 })).toEqual({ stars: 1 });
    expect(parseRating({ stars: 5 })).toEqual({ stars: 5 });
  });

  it.each([[{ stars: 0 }], [{ stars: 6 }], [{ stars: 3.5 }], [{ stars: '4' }], [{}], [null]])(
    'rejeita %j',
    (body) => {
      expect(() => parseRating(body)).toThrow(BadRequestException);
    },
  );
});

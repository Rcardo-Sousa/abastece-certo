import { ageInDays } from '#lib/utils/age-in-days.js';

const TODAY = new Date(2026, 10, 30);

describe('ageInDays', () => {
    it('conta dias de calendário', () => {
        expect(ageInDays('2026-11-30', TODAY)).toBe(0);
        expect(ageInDays('2026-11-23', TODAY)).toBe(7);
    });
});

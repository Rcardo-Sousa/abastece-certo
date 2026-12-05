import { StationsBatchDto } from '#apps/station/src/stations-batch/stations-batch.dto.js';
import { validateDto } from '../@helpers/validate-dto.js';

const ID = '4083ed8b-b780-446e-9348-b60a09c12619';

describe('StationsBatchDto', () => {
    it('separa os ids da vírgula; a posição é opcional', () => {
        const { instance, errors } = validateDto(StationsBatchDto, { ids: ` ${ID}, ${ID} ` });
        expect(errors).toEqual([]);
        expect(instance.ids).toEqual([ID, ID]);
        expect(instance.lat).toBeUndefined();
    });

    it.each([[{}], [{ ids: 'nao-e-uuid' }], [{ ids: Array(51).fill(ID).join(',') }]])('rejeita %j', (query) => {
        expect(validateDto(StationsBatchDto, query).errors).toEqual([
            'Parâmetro "ids" deve ter de 1 a 50 ids separados por vírgula.',
        ]);
    });
});

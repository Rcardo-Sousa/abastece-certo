import { NotFoundException } from '@nestjs/common';
import { BaseService } from '#lib/@base/base.service.js';

class ExampleService extends BaseService {
    find() {
        this.notFoundThrow('STATION_NOT_FOUND');
    }
}

describe('BaseService', () => {
    it('lança o erro com o código "NomeDoService.CODIGO"', () => {
        const error = (() => {
            try {
                new ExampleService().find();
            } catch (caught) {
                return caught as NotFoundException;
            }
        })();
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error?.getResponse()).toEqual({ code: 'ExampleService.STATION_NOT_FOUND' });
    });
});

import { apiHealthcheckServer } from '../../@api/healthcheck/api-healthcheck-server.js';

describe('healthcheck > HealthcheckServer', () => {
    it('Render | verifica a API | espera banco e Redis no ar', async () => {
        const health = await apiHealthcheckServer();

        expect(health.status).toBe('ok');
        expect(health.info.database?.status).toBe('up');
        expect(health.info.redis?.status).toBe('up');
    });
});

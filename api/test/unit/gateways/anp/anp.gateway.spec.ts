import { AnpGateway } from '#lib/gateways/anp/anp.gateway.js';

const PAGE = `
  <a href="https://www.gov.br/anp/x/dsan/2026/09-dados-abertos-precos-2026-09-gasolina-etanol.csv">set</a>
  <a href="https://www.gov.br/anp/x/qus/ultimas-4-semanas-gasolina-etanol.csv">4 semanas</a>
  <a href="https://www.gov.br/anp/x/qus/ultimas-4-semanas-diesel-gnv.csv">4 semanas</a>
  <a href="https://www.gov.br/anp/x/qus/ultimas-4-semanas-glp.csv">GLP</a>
`;

describe('AnpGateway.findLatestPriceCsvUrls', () => {
    it('usa ANP_CSV_URLS quando informado, sem acessar a ANP', async () => {
        const fetchFn = vi.fn<typeof fetch>();
        const gateway = new AnpGateway({ fetchFn });
        await expect(gateway.findLatestPriceCsvUrls(['https://a.csv', 'https://b.csv'])).resolves.toEqual([
            'https://a.csv',
            'https://b.csv',
        ]);
        expect(fetchFn).not.toHaveBeenCalled();
    });

    it('procura na página da ANP quando não há URL configurada', async () => {
        const fetchFn = vi.fn<typeof fetch>(async () => new Response(PAGE));
        await expect(new AnpGateway({ fetchFn }).findLatestPriceCsvUrls()).resolves.toHaveLength(2);
    });

    it('falha com mensagem clara se a página não tiver os arquivos', async () => {
        const fetchFn = vi.fn<typeof fetch>(async () => new Response('<html></html>'));
        await expect(new AnpGateway({ fetchFn }).findLatestPriceCsvUrls()).rejects.toThrow('ANP_CSV_URLS');
    });
});

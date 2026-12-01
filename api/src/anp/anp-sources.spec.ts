import { findLatestCsvLinks, findMonthlyCsvLinks, resolveCsvUrls } from './anp-sources.js';

const PAGE = `
  <a href="https://www.gov.br/anp/x/dsan/2026/09-dados-abertos-precos-2026-09-gasolina-etanol.csv">set</a>
  <a href="https://www.gov.br/anp/x/qus/ultimas-4-semanas-gasolina-etanol.csv">4 semanas</a>
  <a href="https://www.gov.br/anp/x/qus/ultimas-4-semanas-diesel-gnv.csv">4 semanas</a>
  <a href="https://www.gov.br/anp/x/qus/ultimas-4-semanas-glp.csv">GLP</a>
`;

describe('findLatestCsvLinks', () => {
  it('pega só os CSVs "últimas 4 semanas" de gasolina/etanol e diesel/GNV', () => {
    expect(findLatestCsvLinks(PAGE)).toEqual([
      'https://www.gov.br/anp/x/qus/ultimas-4-semanas-gasolina-etanol.csv',
      'https://www.gov.br/anp/x/qus/ultimas-4-semanas-diesel-gnv.csv',
    ]);
  });
});

describe('findMonthlyCsvLinks', () => {
  const page = `
    <a href="https://x/dsan/2026/10-gasolina-etanol.csv">out</a>
    <a href="https://x/dsan/2026/10-diesel-gnv.csv">out</a>
    <a href="https://x/dsan/2026/09-dados-abertos-precos-2026-09-gasolina-etanol.csv">set</a>
    <a href="https://x/dsan/2026/09-dados-abertos-precos-2026-09-diesel-gnv.csv">set</a>
    <a href="https://x/dsan/2026/08-dados-abertos-precos-2026-08-gasolina-etanol.csv">ago</a>
    <a href="https://x/dsan/2026/10-glp.csv">glp</a>`;

  it('pega os meses mais recentes, dos dois arquivos, do mais antigo ao mais novo', () => {
    expect(findMonthlyCsvLinks(page, 2)).toEqual([
      'https://x/dsan/2026/09-dados-abertos-precos-2026-09-diesel-gnv.csv',
      'https://x/dsan/2026/09-dados-abertos-precos-2026-09-gasolina-etanol.csv',
      'https://x/dsan/2026/10-diesel-gnv.csv',
      'https://x/dsan/2026/10-gasolina-etanol.csv',
    ]);
  });
});

describe('resolveCsvUrls', () => {
  it('usa ANP_CSV_URLS quando informado, sem acessar a ANP', async () => {
    const fetchFn = vi.fn<typeof fetch>();
    await expect(resolveCsvUrls(' https://a.csv , https://b.csv', { fetchFn })).resolves.toEqual([
      'https://a.csv',
      'https://b.csv',
    ]);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('procura na página da ANP quando não há URL configurada', async () => {
    const fetchFn = vi.fn<typeof fetch>(async () => new Response(PAGE));
    await expect(resolveCsvUrls(undefined, { fetchFn })).resolves.toHaveLength(2);
  });

  it('falha com mensagem clara se a página não tiver os arquivos', async () => {
    const fetchFn = vi.fn<typeof fetch>(async () => new Response('<html></html>'));
    await expect(resolveCsvUrls(undefined, { fetchFn })).rejects.toThrow('ANP_CSV_URLS');
  });
});

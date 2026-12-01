import { fetchFuelStations, toStationInput } from './overpass.js';

describe('toStationInput', () => {
  it('usa lat/lon de um node e monta o endereço', () => {
    expect(
      toStationInput({
        type: 'node',
        id: 1,
        lat: -15.6,
        lon: -56.1,
        tags: {
          name: ' Posto Papai ',
          brand: 'Shell',
          'addr:street': 'Av. do CPA',
          'addr:housenumber': '100',
          'addr:city': 'Cuiabá',
        },
      }),
    ).toEqual({
      osmRef: 'node/1',
      name: 'Posto Papai',
      brand: 'Shell',
      address: 'Av. do CPA, 100',
      city: 'Cuiabá',
      lat: -15.6,
      lng: -56.1,
    });
  });

  it('usa o centro de um way e aceita postos sem tags', () => {
    expect(
      toStationInput({ type: 'way', id: 2, center: { lat: -15.7, lon: -56.2 } }),
    ).toEqual({
      osmRef: 'way/2',
      name: null,
      brand: null,
      address: null,
      city: null,
      lat: -15.7,
      lng: -56.2,
    });
  });

  it('ignora elementos sem coordenada', () => {
    expect(toStationInput({ type: 'relation', id: 3 })).toBeNull();
  });
});

describe('fetchFuelStations', () => {
  const wait = () => Promise.resolve();

  it('tenta de novo quando o servidor oscila', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('', { status: 502 }))
      .mockResolvedValueOnce(
        Response.json({
          elements: [{ type: 'node', id: 9, lat: -15.6, lon: -56.1 }],
        }),
      );

    const stations = await fetchFuelStations([0, 0, 1, 1], { fetchFn, wait });

    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(stations.map((s) => s.osmRef)).toEqual(['node/9']);
  });

  it('lança erro quando todos os servidores falham', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('', { status: 504 }));

    await expect(
      fetchFuelStations([0, 0, 1, 1], { fetchFn, wait }),
    ).rejects.toThrow('Overpass indisponível');
    // 2 servidores × 3 tentativas.
    expect(fetchFn).toHaveBeenCalledTimes(6);
  });
});

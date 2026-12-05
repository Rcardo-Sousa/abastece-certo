import { OverpassGateway } from '#lib/gateways/overpass/overpass.gateway.js';

describe('OverpassGateway.fetchFuelStations', () => {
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

        const stations = await new OverpassGateway({ fetchFn, wait }).fetchFuelStations([0, 0, 1, 1]);

        expect(fetchFn).toHaveBeenCalledTimes(2);
        expect(stations.map((s) => s.osmRef)).toEqual(['node/9']);
    });

    it('lança erro quando todos os servidores falham', async () => {
        const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 504 }));

        await expect(new OverpassGateway({ fetchFn, wait }).fetchFuelStations([0, 0, 1, 1])).rejects.toThrow(
            'Overpass indisponível',
        );
        // 2 servidores × 3 tentativas.
        expect(fetchFn).toHaveBeenCalledTimes(6);
    });
});

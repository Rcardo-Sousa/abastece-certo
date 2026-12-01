import 'package:abastece_certo/features/favorites/viewmodels/favorites_view_model.dart';
import 'package:abastece_certo/features/preferences/models/vehicle.dart';
import 'package:abastece_certo/features/preferences/viewmodels/preferences_view_model.dart';
import 'package:abastece_certo/features/ranking/models/ranking.dart';
import 'package:abastece_certo/features/ranking/viewmodels/ranking_view_model.dart';
import 'package:abastece_certo/features/stations/models/fuel.dart';
import 'package:abastece_certo/features/stations/models/station.dart';
import 'package:abastece_certo/features/stations/viewmodels/map_view_model.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:latlong2/latlong.dart';

import '../support/fakes.dart';

void main() {
  group('Ranking', () {
    test('pede o ranking com combustível, veículo e raio escolhidos', () async {
      final repo = FakeRankingRepository(RankingResult(items: [ranked('a', 1)]));
      final c = await makeContainer(ranking: repo);
      addTearDown(c.dispose);

      c.read(selectedFuelProvider.notifier).select(Fuel.etanol);
      c.read(vehicleProvider.notifier).choose(VehicleKind.carro);
      c.read(rankingRadiusProvider.notifier).select(10000);
      final result = await c.read(rankingProvider.future);

      expect(result.best?.id, 'a');
      final call = repo.calls.last;
      expect(call.fuel, Fuel.etanol);
      expect(call.vehicle, Vehicle.carro);
      expect(call.radius, 10000);
    });
  });

  group('Favoritos', () {
    test('salvar, remover e lembrar na próxima abertura', () async {
      final c = await makeContainer();
      addTearDown(c.dispose);
      final vm = c.read(favoritesProvider.notifier);

      vm.toggle('a');
      vm.toggle('b');
      expect(c.read(favoritesProvider), ['b', 'a']);
      vm.toggle('a');
      expect(c.read(favoritesProvider), ['b']);

      final again = await makeContainer(prefs: {'ac:favorites': ['b']});
      addTearDown(again.dispose);
      expect(again.read(favoritesProvider), ['b']);
    });
  });

  group('Preferências', () {
    test('veículo ignora valores fora da faixa e combustível salvo é lido', () async {
      final c = await makeContainer(prefs: {'ac:fuel': 'diesel_s10'});
      addTearDown(c.dispose);
      expect(c.read(selectedFuelProvider), Fuel.dieselS10);

      c.read(vehicleProvider.notifier).update(kmPerLiter: 500);
      expect(c.read(vehicleProvider), Vehicle.moto);
      c.read(vehicleProvider.notifier).update(kmPerLiter: 40);
      expect(c.read(vehicleProvider).kmPerLiter, 40);
    });
  });

  group('Mapa', () {
    test('filtros "só com preço" e "abaixo da média"', () async {
      final repo = FakeStationsRepository(
        stations: [station('caro', gasolina: 7.2), station('barato', gasolina: 6.5), station('sem')],
        averagesList: const [PriceAverage(fuel: Fuel.gasolina, average: 6.9, stations: 40)],
      );
      final c = await makeContainer(stations: repo);
      addTearDown(c.dispose);
      await c.read(averagesProvider.future);
      await c.read(mapViewModelProvider.notifier).loadAround(const LatLng(-15.6, -56.1), 3000);

      expect(c.read(visibleStationsProvider), hasLength(3));
      c.read(mapViewModelProvider.notifier).toggleOnlyPriced();
      expect(c.read(visibleStationsProvider).map((s) => s.id), ['caro', 'barato']);
      c.read(mapViewModelProvider.notifier).toggleBelowAverage();
      expect(c.read(visibleStationsProvider).map((s) => s.id), ['barato']);
    });

    test('preço antigo (mais de 15 dias) não conta como "com preço"', () async {
      final repo = FakeStationsRepository(stations: [station('velho', gasolina: 6.5, collectedOn: '2020-01-01')]);
      final c = await makeContainer(stations: repo);
      addTearDown(c.dispose);
      await c.read(mapViewModelProvider.notifier).loadAround(const LatLng(-15.6, -56.1), 3000);
      c.read(mapViewModelProvider.notifier).toggleOnlyPriced();
      expect(c.read(visibleStationsProvider), isEmpty);
    });
  });
}

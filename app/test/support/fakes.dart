import 'package:abastece_certo/core/storage/preferences_store.dart';
import 'package:abastece_certo/features/dashboard/models/dashboard.dart';
import 'package:abastece_certo/features/dashboard/repositories/dashboard_repository.dart';
import 'package:abastece_certo/features/preferences/models/vehicle.dart';
import 'package:abastece_certo/features/ranking/models/ranking.dart';
import 'package:abastece_certo/features/ranking/repositories/ranking_repository.dart';
import 'package:abastece_certo/features/stations/models/fuel.dart';
import 'package:abastece_certo/features/stations/models/station.dart';
import 'package:abastece_certo/features/stations/repositories/stations_repository.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';
import 'package:shared_preferences/shared_preferences.dart';

String today() {
  final d = DateTime.now();
  return '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
}

Station station(String id, {String? name, double? gasolina, String? collectedOn}) => Station(
      id: id,
      name: name ?? 'Posto $id',
      brand: null,
      address: 'Rua $id',
      city: 'Cuiabá',
      lat: -15.6,
      lng: -56.1,
      distanceMeters: 500,
      prices: [
        if (gasolina != null)
          StationPrice(
            fuel: Fuel.gasolina,
            value: gasolina,
            source: PriceSource.anp,
            collectedOn: collectedOn ?? today(),
            createdAt: DateTime.now(),
          ),
      ],
      rating: const StationRating(average: null, count: 0),
    );

RankedStation ranked(String id, int rank, {double total = 66, double savings = 0}) => RankedStation(
      id: id,
      name: 'Posto $id',
      brand: null,
      address: null,
      city: 'Cuiabá',
      lat: -15.6,
      lng: -56.1,
      rank: rank,
      distanceMeters: 800,
      price: 6.59,
      source: PriceSource.anp,
      collectedOn: today(),
      ageDays: 0,
      highConfidence: true,
      tripCost: 0.3,
      fillCost: 65.9,
      totalCost: total,
      savings: savings,
    );

class FakeStationsRepository implements StationsRepository {
  FakeStationsRepository({this.stations = const [], this.averagesList = const []});

  List<Station> stations;
  List<PriceAverage> averagesList;
  final reported = <(String, Fuel, double)>[];

  @override
  Future<List<Station>> nearby(LatLng center, double radiusMeters) async => stations;
  @override
  Future<List<Station>> byIds(List<String> ids, {LatLng? origin}) async => stations.where((s) => ids.contains(s.id)).toList();
  @override
  Future<List<StationSummary>> search(String text) async => stations;
  @override
  Future<List<PricePoint>> history(String stationId) async => const [];
  @override
  Future<Comparison?> comparison(String stationId, Fuel fuel) async => null;
  @override
  Future<List<PriceAverage>> averages({bool refresh = false}) async => averagesList;
  @override
  Future<StationPrice> reportPrice(String stationId, Fuel fuel, double value) async {
    reported.add((stationId, fuel, value));
    return StationPrice(fuel: fuel, value: value, source: PriceSource.driver, collectedOn: today(), createdAt: DateTime.now());
  }

  @override
  Future<StationRating> rate(String stationId, int stars) async => StationRating(average: stars.toDouble(), count: 1);
}

class FakeRankingRepository implements RankingRepository {
  FakeRankingRepository(this.result);

  RankingResult result;
  final calls = <({LatLng origin, Fuel fuel, Vehicle vehicle, int radius})>[];

  @override
  Future<RankingResult> ranking({required LatLng origin, required Fuel fuel, required Vehicle vehicle, int radius = 5000}) async {
    calls.add((origin: origin, fuel: fuel, vehicle: vehicle, radius: radius));
    return result;
  }
}

class FakeDashboardRepository implements DashboardRepository {
  @override
  Future<Dashboard> dashboard({required int days, String? city, required Fuel fuel}) async => const Dashboard(
        stations: 237,
        withPrice: 58,
        fresh: 26,
        fuels: [],
        byCity: [CityStats(city: 'Cuiabá', stations: 146, withPrice: 32, average: 6.92)],
        history: [],
        lastAnpCollection: '2026-11-25',
        lastDriverReport: null,
        anpPrices: 506,
        driverPrices: 1,
        drops: [],
      );

  @override
  Future<List<PriceDrop>> drops({required int days, required List<String> ids}) async => const [];
}

/// Container com armazenamento em memória e repositórios falsos.
Future<ProviderContainer> makeContainer({
  StationsRepository? stations,
  RankingRepository? ranking,
  DashboardRepository? dashboard,
  Map<String, Object> prefs = const {},
}) async {
  SharedPreferences.setMockInitialValues(prefs);
  final store = PreferencesStore(await SharedPreferences.getInstance());
  return ProviderContainer(overrides: [
    preferencesStoreProvider.overrideWithValue(store),
    if (stations != null) stationsRepositoryProvider.overrideWithValue(stations),
    if (ranking != null) rankingRepositoryProvider.overrideWithValue(ranking),
    if (dashboard != null) dashboardRepositoryProvider.overrideWithValue(dashboard),
  ]);
}

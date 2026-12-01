import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';

import '../models/fuel.dart';
import '../models/station.dart';
import '../services/stations_api.dart';

/// Acesso aos postos. A interface deixa os testes trocarem a API por dados falsos.
abstract interface class StationsRepository {
  Future<List<Station>> nearby(LatLng center, double radiusMeters);
  Future<List<Station>> byIds(List<String> ids, {LatLng? origin});
  Future<List<StationSummary>> search(String text);
  Future<List<PricePoint>> history(String stationId);
  Future<Comparison?> comparison(String stationId, Fuel fuel);
  Future<List<PriceAverage>> averages({bool refresh = false});
  Future<StationPrice> reportPrice(String stationId, Fuel fuel, double value);
  Future<StationRating> rate(String stationId, int stars);
}

class ApiStationsRepository implements StationsRepository {
  ApiStationsRepository(this._api);

  final StationsApi _api;

  /// A média da região muda pouco: guarda em memória até alguém informar preço.
  Future<List<PriceAverage>>? _averages;

  @override
  Future<List<Station>> nearby(LatLng center, double radiusMeters) => _api.nearby(center, radiusMeters);

  @override
  Future<List<Station>> byIds(List<String> ids, {LatLng? origin}) => _api.byIds(ids, origin: origin);

  @override
  Future<List<StationSummary>> search(String text) => _api.search(text);

  @override
  Future<List<PricePoint>> history(String stationId) => _api.history(stationId);

  @override
  Future<Comparison?> comparison(String stationId, Fuel fuel) => _api.comparison(stationId, fuel);

  @override
  Future<List<PriceAverage>> averages({bool refresh = false}) {
    if (refresh || _averages == null) {
      _averages = _api.averages()..catchError((Object _) {
          _averages = null;
          return const <PriceAverage>[];
        });
    }
    return _averages!;
  }

  @override
  Future<StationPrice> reportPrice(String stationId, Fuel fuel, double value) async {
    final price = await _api.reportPrice(stationId, fuel, value);
    _averages = null;
    return price;
  }

  @override
  Future<StationRating> rate(String stationId, int stars) => _api.rate(stationId, stars);
}

final stationsRepositoryProvider =
    Provider<StationsRepository>((ref) => ApiStationsRepository(ref.watch(stationsApiProvider)));

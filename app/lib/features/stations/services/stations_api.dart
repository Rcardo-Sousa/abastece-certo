import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';

import '../../../core/errors/app_exception.dart';
import '../../../core/json/json_reader.dart';
import '../../../core/network/api_client.dart';
import '../models/fuel.dart';
import '../models/station.dart';

/// Chamadas HTTP de postos e preços. Só fala com a API e converte JSON;
/// regras ficam no repositório e nos ViewModels.
class StationsApi {
  StationsApi(this._client);

  final ApiClient _client;

  Future<List<Station>> nearby(LatLng center, double radiusMeters) async {
    final data = await _client.get('/stations', query: {
      'lat': center.latitude.toStringAsFixed(6),
      'lng': center.longitude.toStringAsFixed(6),
      'radius': radiusMeters.clamp(100, 20000).round(),
    });
    return JsonReader.list(data, Station.fromJson);
  }

  Future<List<Station>> byIds(List<String> ids, {LatLng? origin}) async {
    if (ids.isEmpty) return const [];
    final data = await _client.get('/stations/batch', query: {
      'ids': ids.join(','),
      'lat': origin?.latitude.toStringAsFixed(6),
      'lng': origin?.longitude.toStringAsFixed(6),
    });
    return JsonReader.list(data, Station.fromJson);
  }

  Future<List<StationSummary>> search(String text) async {
    final data = await _client.get('/stations/search', query: {'q': text});
    return JsonReader.list(data, StationSummary.fromJson);
  }

  Future<List<PricePoint>> history(String stationId, {int days = 180}) async {
    final data = await _client.get('/stations/$stationId/history', query: {'days': days});
    return JsonReader.list(data, PricePoint.fromJson);
  }

  /// null quando o posto não tem preço recente desse combustível (404).
  Future<Comparison?> comparison(String stationId, Fuel fuel, {int radius = 3000}) async {
    try {
      final data = await _client.get('/stations/$stationId/compare', query: {'fuel': fuel.apiValue, 'radius': radius});
      return Comparison.fromJson(JsonReader.of(data));
    } on ServerException catch (error) {
      if (error.isNotFound) return null;
      rethrow;
    }
  }

  Future<List<PriceAverage>> averages() async =>
      JsonReader.list(await _client.get('/prices/averages'), PriceAverage.fromJson);

  Future<StationPrice> reportPrice(String stationId, Fuel fuel, double value) async {
    final data = await _client.post('/stations/$stationId/prices', {'fuel': fuel.apiValue, 'value': value});
    return StationPrice.fromJson(JsonReader.of(data));
  }

  Future<StationRating> rate(String stationId, int stars) async {
    final data = await _client.post('/stations/$stationId/ratings', {'stars': stars});
    return StationRating.fromJson(JsonReader.of(data));
  }
}

final stationsApiProvider = Provider<StationsApi>((ref) => StationsApi(ref.watch(apiClientProvider)));

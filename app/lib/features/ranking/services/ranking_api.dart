import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';

import '../../../core/json/json_reader.dart';
import '../../../core/network/api_client.dart';
import '../../preferences/models/vehicle.dart';
import '../../stations/models/fuel.dart';
import '../models/ranking.dart';

class RankingApi {
  RankingApi(this._client);

  final ApiClient _client;

  Future<RankingResult> ranking({
    required LatLng origin,
    required Fuel fuel,
    required Vehicle vehicle,
    int radius = 5000,
  }) async {
    final data = await _client.get('/ranking', query: {
      'lat': origin.latitude.toStringAsFixed(5),
      'lng': origin.longitude.toStringAsFixed(5),
      'radius': radius,
      'fuel': fuel.apiValue,
      'liters': vehicle.liters,
      'kmPerLiter': vehicle.kmPerLiter,
    });
    return RankingResult.fromJson(JsonReader.of(data));
  }
}

final rankingApiProvider = Provider<RankingApi>((ref) => RankingApi(ref.watch(apiClientProvider)));

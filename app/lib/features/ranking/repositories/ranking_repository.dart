import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';

import '../../preferences/models/vehicle.dart';
import '../../stations/models/fuel.dart';
import '../models/ranking.dart';
import '../services/ranking_api.dart';

/// O ranking é calculado na API (mesma regra da web); aqui só se pede.
abstract interface class RankingRepository {
  Future<RankingResult> ranking({required LatLng origin, required Fuel fuel, required Vehicle vehicle, int radius});
}

class ApiRankingRepository implements RankingRepository {
  ApiRankingRepository(this._api);

  final RankingApi _api;

  @override
  Future<RankingResult> ranking({required LatLng origin, required Fuel fuel, required Vehicle vehicle, int radius = 5000}) =>
      _api.ranking(origin: origin, fuel: fuel, vehicle: vehicle, radius: radius);
}

final rankingRepositoryProvider =
    Provider<RankingRepository>((ref) => ApiRankingRepository(ref.watch(rankingApiProvider)));

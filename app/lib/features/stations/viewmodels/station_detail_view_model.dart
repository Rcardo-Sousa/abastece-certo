import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/fuel.dart';
import '../models/station.dart';
import '../repositories/stations_repository.dart';
import 'map_view_model.dart';

class StationDetailData {
  const StationDetailData({required this.comparison, required this.history});

  final Comparison? comparison;
  final List<PricePoint> history;
}

/// Comparação com os vizinhos e histórico do posto, para o combustível escolhido.
final stationDetailProvider = FutureProvider.autoDispose.family<StationDetailData, (String, Fuel)>((ref, args) async {
  final (id, fuel) = args;
  final repo = ref.watch(stationsRepositoryProvider);
  final results = await Future.wait([repo.comparison(id, fuel), repo.history(id)]);
  return StationDetailData(comparison: results[0] as Comparison?, history: results[1] as List<PricePoint>);
});

/// Ações do motorista no posto. Depois de enviar, atualiza o que depende dos preços.
class StationActions {
  StationActions(this._ref);

  final Ref _ref;

  Future<StationPrice> reportPrice(String stationId, Fuel fuel, double value) async {
    final price = await _ref.read(stationsRepositoryProvider).reportPrice(stationId, fuel, value);
    _afterChange(stationId);
    return price;
  }

  Future<StationRating> rate(String stationId, int stars) async {
    final rating = await _ref.read(stationsRepositoryProvider).rate(stationId, stars);
    _afterChange(stationId);
    return rating;
  }

  void _afterChange(String stationId) {
    _ref.invalidate(averagesProvider);
    _ref.invalidate(bestValueProvider);
    _ref.invalidate(stationDetailProvider);
    _ref.read(mapViewModelProvider.notifier).refresh();
  }
}

final stationActionsProvider = Provider<StationActions>(StationActions.new);

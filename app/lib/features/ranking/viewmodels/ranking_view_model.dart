import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../preferences/viewmodels/preferences_view_model.dart';
import '../../stations/viewmodels/location_view_model.dart';
import '../models/ranking.dart';
import '../repositories/ranking_repository.dart';

/// Raio do ranking em metros.
class RankingRadiusViewModel extends Notifier<int> {
  static const options = [2000, 5000, 10000];

  @override
  int build() => 5000;

  void select(int radius) => state = radius;
}

final rankingRadiusProvider = NotifierProvider<RankingRadiusViewModel, int>(RankingRadiusViewModel.new);

/// Ranking pelo custo real: recalcula quando muda combustível, veículo, raio ou posição.
final rankingProvider = FutureProvider.autoDispose<RankingResult>((ref) {
  return ref.watch(rankingRepositoryProvider).ranking(
        origin: ref.watch(locationProvider.select((s) => s.reference)),
        fuel: ref.watch(selectedFuelProvider),
        vehicle: ref.watch(vehicleProvider),
        radius: ref.watch(rankingRadiusProvider),
      );
});

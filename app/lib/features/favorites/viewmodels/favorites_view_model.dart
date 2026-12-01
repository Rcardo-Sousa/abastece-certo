import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../dashboard/models/dashboard.dart';
import '../../dashboard/repositories/dashboard_repository.dart';
import '../../stations/models/station.dart';
import '../../stations/repositories/stations_repository.dart';
import '../repositories/favorites_repository.dart';

/// Ids dos postos favoritos (salvos no aparelho).
class FavoritesViewModel extends Notifier<List<String>> {
  @override
  List<String> build() => ref.read(favoritesRepositoryProvider).load();

  bool isFavorite(String id) => state.contains(id);

  void toggle(String id) {
    state = state.contains(id)
        ? state.where((x) => x != id).toList()
        : [id, ...state].take(FavoritesRepository.max).toList();
    ref.read(favoritesRepositoryProvider).save(state);
  }
}

final favoritesProvider = NotifierProvider<FavoritesViewModel, List<String>>(FavoritesViewModel.new);

class FavoritesData {
  const FavoritesData({required this.stations, required this.drops});

  final List<Station> stations;
  final List<PriceDrop> drops;
}

/// Os postos favoritos com preço atual e quedas de preço dos últimos 30 dias.
final favoriteStationsProvider = FutureProvider.autoDispose<FavoritesData>((ref) async {
  final ids = ref.watch(favoritesProvider);
  if (ids.isEmpty) return const FavoritesData(stations: [], drops: []);
  final results = await Future.wait([
    ref.watch(stationsRepositoryProvider).byIds(ids),
    ref.watch(dashboardRepositoryProvider).drops(days: 30, ids: ids),
  ]);
  final stations = results[0] as List<Station>;
  // Mantém a ordem em que foram salvos.
  final ordered = [
    for (final id in ids) ...stations.where((s) => s.id == id),
  ];
  return FavoritesData(stations: ordered, drops: results[1] as List<PriceDrop>);
});

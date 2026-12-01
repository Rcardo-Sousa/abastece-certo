import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';

import '../../../core/format/formatters.dart';
import '../../preferences/viewmodels/preferences_view_model.dart';
import '../../ranking/models/ranking.dart';
import '../../ranking/repositories/ranking_repository.dart';
import '../models/fuel.dart';
import '../models/station.dart';
import '../repositories/stations_repository.dart';
import 'location_view_model.dart';

class MapState {
  const MapState({this.stations = const [], this.loading = false, this.error, this.onlyPriced = false, this.belowAverage = false});

  final List<Station> stations;
  final bool loading;
  final Object? error;
  final bool onlyPriced;
  final bool belowAverage;

  MapState copyWith({List<Station>? stations, bool? loading, Object? error, bool clearError = false, bool? onlyPriced, bool? belowAverage}) =>
      MapState(
        stations: stations ?? this.stations,
        loading: loading ?? this.loading,
        error: clearError ? null : (error ?? this.error),
        onlyPriced: onlyPriced ?? this.onlyPriced,
        belowAverage: belowAverage ?? this.belowAverage,
      );
}

/// Postos da área visível do mapa e os filtros por preço.
class MapViewModel extends Notifier<MapState> {
  int _requestId = 0;
  LatLng? _lastCenter;
  double _lastRadius = 5000;

  @override
  MapState build() => const MapState();

  /// Carrega os postos em volta do centro. Respostas atrasadas de buscas antigas são ignoradas.
  Future<void> loadAround(LatLng center, double radiusMeters) async {
    _lastCenter = center;
    _lastRadius = radiusMeters;
    final id = ++_requestId;
    state = state.copyWith(loading: true, clearError: true);
    try {
      final stations = await ref.read(stationsRepositoryProvider).nearby(center, radiusMeters);
      if (id == _requestId) state = state.copyWith(stations: stations, loading: false);
    } catch (error) {
      if (id == _requestId) state = state.copyWith(loading: false, error: error);
    }
  }

  Future<void> refresh() async {
    if (_lastCenter != null) await loadAround(_lastCenter!, _lastRadius);
  }

  void toggleOnlyPriced() => state = state.copyWith(onlyPriced: !state.onlyPriced);
  void toggleBelowAverage() => state = state.copyWith(belowAverage: !state.belowAverage);
}

final mapViewModelProvider = NotifierProvider<MapViewModel, MapState>(MapViewModel.new);

/// Média da região por combustível.
final averagesProvider = FutureProvider<List<PriceAverage>>((ref) => ref.watch(stationsRepositoryProvider).averages());

double? averageFor(List<PriceAverage> averages, Fuel fuel) {
  for (final a in averages) {
    if (a.fuel == fuel) return a.average;
  }
  return null;
}

/// Postos depois dos filtros "só com preço" e "abaixo da média".
final visibleStationsProvider = Provider<List<Station>>((ref) {
  final state = ref.watch(mapViewModelProvider);
  final fuel = ref.watch(selectedFuelProvider);
  final average = averageFor(ref.watch(averagesProvider).value ?? const [], fuel);
  return state.stations.where((s) {
    final price = Fmt.priceFor(s, fuel);
    if ((state.onlyPriced || state.belowAverage) && price == null) return false;
    if (state.belowAverage && average != null && price != null && price.value >= average) return false;
    return true;
  }).toList(growable: false);
});

/// O melhor custo real num raio de 5 km da referência (cartão do mapa).
final bestValueProvider = FutureProvider.autoDispose<RankingResult>((ref) {
  final origin = ref.watch(locationProvider.select((s) => s.reference));
  return ref.watch(rankingRepositoryProvider).ranking(
        origin: origin,
        fuel: ref.watch(selectedFuelProvider),
        vehicle: ref.watch(vehicleProvider),
      );
});

/// Posto pedido por outra aba ("Ver no mapa"): o mapa abre e limpa.
class FocusedStationViewModel extends Notifier<String?> {
  @override
  String? build() => null;

  void focus(String id) => state = id;
  void clear() => state = null;
}

final focusedStationProvider = NotifierProvider<FocusedStationViewModel, String?>(FocusedStationViewModel.new);

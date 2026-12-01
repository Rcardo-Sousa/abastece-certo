import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';

import '../../../core/location/location_service.dart';

/// Centro entre Cuiabá e Várzea Grande (o mesmo da web).
const defaultCenter = LatLng(-15.6145, -56.0917);

class LocationState {
  const LocationState({this.user, this.accuracy, this.mapCenter = defaultCenter, this.locating = false, this.message});

  final LatLng? user;
  final double? accuracy;

  /// Onde o motorista deixou o mapa: referência quando não há localização.
  final LatLng mapCenter;
  final bool locating;
  final String? message;

  /// Posição usada nas contas, arredondada em ~100 m como no cache da API.
  LatLng get reference {
    final p = user ?? mapCenter;
    double r(double v) => double.parse(v.toStringAsFixed(3));
    return LatLng(r(p.latitude), r(p.longitude));
  }

  bool get hasUser => user != null;

  LocationState copyWith({LatLng? user, double? accuracy, LatLng? mapCenter, bool? locating, String? message, bool clearMessage = false}) =>
      LocationState(
        user: user ?? this.user,
        accuracy: accuracy ?? this.accuracy,
        mapCenter: mapCenter ?? this.mapCenter,
        locating: locating ?? this.locating,
        message: clearMessage ? null : (message ?? this.message),
      );
}

class LocationViewModel extends Notifier<LocationState> {
  @override
  LocationState build() => const LocationState();

  Future<LatLng?> locate() async {
    state = state.copyWith(locating: true, clearMessage: true);
    final result = await ref.read(locationServiceProvider).current();
    switch (result) {
      case LocationFound(:final position, :final accuracyMeters):
        state = state.copyWith(user: position, accuracy: accuracyMeters, locating: false);
        return position;
      case LocationUnavailable(:final message):
        state = state.copyWith(locating: false, message: message);
        return null;
    }
  }

  /// Só movimentos feitos pelo motorista mudam a referência (não o "ir até o posto").
  void setMapCenter(LatLng center) {
    if (state.mapCenter == center) return;
    state = state.copyWith(mapCenter: center);
  }
}

final locationProvider = NotifierProvider<LocationViewModel, LocationState>(LocationViewModel.new);

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../stations/models/fuel.dart';
import '../models/vehicle.dart';
import '../repositories/preferences_repository.dart';

/// Combustível escolhido: vale para mapa, ranking, favoritos e painel.
class SelectedFuelViewModel extends Notifier<Fuel> {
  @override
  Fuel build() => ref.read(preferencesRepositoryProvider).loadFuel();

  void select(Fuel fuel) {
    state = fuel;
    ref.read(preferencesRepositoryProvider).saveFuel(fuel);
  }
}

final selectedFuelProvider = NotifierProvider<SelectedFuelViewModel, Fuel>(SelectedFuelViewModel.new);

/// Veículo do motorista (consumo e litros), usado no custo real.
class VehicleViewModel extends Notifier<Vehicle> {
  @override
  Vehicle build() => ref.read(preferencesRepositoryProvider).loadVehicle();

  void choose(VehicleKind kind) => _save(kind == VehicleKind.moto ? Vehicle.moto : Vehicle.carro);

  /// Ignora valores fora da faixa aceita pela API (3–80 km/l, 1–100 litros).
  void update({double? kmPerLiter, double? liters}) {
    if (kmPerLiter != null && (kmPerLiter < 3 || kmPerLiter > 80)) return;
    if (liters != null && (liters < 1 || liters > 100)) return;
    _save(state.copyWith(kmPerLiter: kmPerLiter, liters: liters));
  }

  void _save(Vehicle vehicle) {
    state = vehicle;
    ref.read(preferencesRepositoryProvider).saveVehicle(vehicle);
  }
}

final vehicleProvider = NotifierProvider<VehicleViewModel, Vehicle>(VehicleViewModel.new);

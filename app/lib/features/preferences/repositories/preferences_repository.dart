import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/storage/preferences_store.dart';
import '../../stations/models/fuel.dart';
import '../models/vehicle.dart';

/// Combustível e veículo escolhidos, salvos no aparelho.
class PreferencesRepository {
  PreferencesRepository(this._store);

  final PreferencesStore _store;

  Fuel loadFuel() => Fuel.fromApi(_store.readString('ac:fuel') ?? '') ?? Fuel.gasolina;
  Future<void> saveFuel(Fuel fuel) => _store.writeString('ac:fuel', fuel.apiValue);

  Vehicle loadVehicle() => Vehicle.fromJson(_store.readJson('ac:vehicle'));
  Future<void> saveVehicle(Vehicle vehicle) => _store.writeJson('ac:vehicle', vehicle.toJson());
}

final preferencesRepositoryProvider =
    Provider<PreferencesRepository>((ref) => PreferencesRepository(ref.watch(preferencesStoreProvider)));

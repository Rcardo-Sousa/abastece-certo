import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../stations/models/fuel.dart';
import '../models/dashboard.dart';
import '../services/dashboard_api.dart';

abstract interface class DashboardRepository {
  Future<Dashboard> dashboard({required int days, String? city, required Fuel fuel});
  Future<List<PriceDrop>> drops({required int days, required List<String> ids});
}

class ApiDashboardRepository implements DashboardRepository {
  ApiDashboardRepository(this._api);

  final DashboardApi _api;

  @override
  Future<Dashboard> dashboard({required int days, String? city, required Fuel fuel}) =>
      _api.dashboard(days: days, city: city, fuel: fuel);

  @override
  Future<List<PriceDrop>> drops({required int days, required List<String> ids}) => _api.drops(days: days, ids: ids);
}

final dashboardRepositoryProvider =
    Provider<DashboardRepository>((ref) => ApiDashboardRepository(ref.watch(dashboardApiProvider)));

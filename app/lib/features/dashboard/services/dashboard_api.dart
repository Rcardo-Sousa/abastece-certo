import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/json/json_reader.dart';
import '../../../core/network/api_client.dart';
import '../../stations/models/fuel.dart';
import '../models/dashboard.dart';

class DashboardApi {
  DashboardApi(this._client);

  final ApiClient _client;

  Future<Dashboard> dashboard({required int days, String? city, required Fuel fuel}) async {
    final data = await _client.get('/dashboard', query: {'days': days, 'city': city, 'fuel': fuel.apiValue});
    return Dashboard.fromJson(JsonReader.of(data));
  }

  /// Quedas de preço dos postos informados (favoritos).
  Future<List<PriceDrop>> drops({required int days, required List<String> ids}) async {
    if (ids.isEmpty) return const [];
    final data = await _client.get('/prices/drops', query: {'days': days, 'ids': ids.join(',')});
    return JsonReader.list(data, PriceDrop.fromJson);
  }
}

final dashboardApiProvider = Provider<DashboardApi>((ref) => DashboardApi(ref.watch(apiClientProvider)));

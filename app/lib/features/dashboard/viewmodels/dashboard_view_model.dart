import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../preferences/viewmodels/preferences_view_model.dart';
import '../models/dashboard.dart';
import '../repositories/dashboard_repository.dart';

class DashboardFilter {
  const DashboardFilter({this.days = 90, this.city});

  final int days;

  /// null = Cuiabá e Várzea Grande.
  final String? city;

  @override
  bool operator ==(Object other) => other is DashboardFilter && other.days == days && other.city == city;

  @override
  int get hashCode => Object.hash(days, city);
}

class DashboardFilterViewModel extends Notifier<DashboardFilter> {
  static const periods = {30: '30 dias', 90: '3 meses', 180: '6 meses'};
  static const cities = ['Cuiabá', 'Várzea Grande'];

  @override
  DashboardFilter build() => const DashboardFilter();

  void setDays(int days) => state = DashboardFilter(days: days, city: state.city);
  void setCity(String? city) => state = DashboardFilter(days: state.days, city: city);
}

final dashboardFilterProvider = NotifierProvider<DashboardFilterViewModel, DashboardFilter>(DashboardFilterViewModel.new);

final dashboardProvider = FutureProvider.autoDispose<Dashboard>((ref) {
  final filter = ref.watch(dashboardFilterProvider);
  return ref.watch(dashboardRepositoryProvider).dashboard(
        days: filter.days,
        city: filter.city,
        fuel: ref.watch(selectedFuelProvider),
      );
});

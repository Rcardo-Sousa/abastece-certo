import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/format/formatters.dart';
import '../../../core/format/links.dart';
import '../../../design_system/tokens.dart';
import '../../../design_system/widgets/fuel_chips.dart';
import '../../../design_system/widgets/states.dart';
import '../../preferences/viewmodels/preferences_view_model.dart';
import '../../stations/viewmodels/location_view_model.dart';
import '../../stations/viewmodels/map_view_model.dart';
import '../viewmodels/favorites_view_model.dart';

/// Postos salvos no aparelho, com o preço atual e quedas de preço.
class FavoritesScreen extends ConsumerWidget {
  const FavoritesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final ids = ref.watch(favoritesProvider);
    final fuel = ref.watch(selectedFuelProvider);
    final data = ref.watch(favoriteStationsProvider);
    final user = ref.watch(locationProvider.select((s) => s.user));

    return Scaffold(
      appBar: AppBar(title: const Text('Favoritos')),
      body: ids.isEmpty
          ? ListView(
              padding: const EdgeInsets.all(AppSpace.lg),
              children: [
                EmptyState(
                  title: 'Nenhum posto salvo ainda',
                  message: 'No mapa, abra um posto e toque na estrela para salvar. '
                      'Aqui você vê o preço atual de cada um e avisamos quando algum baixar.',
                  action: FilledButton(onPressed: () => context.go('/mapa'), child: const Text('Ir para o mapa')),
                ),
              ],
            )
          : RefreshIndicator(
              onRefresh: () => ref.refresh(favoriteStationsProvider.future),
              child: ListView(
                padding: const EdgeInsets.symmetric(vertical: AppSpace.md),
                children: [
                  FuelChips(selected: fuel, onChanged: (f) => ref.read(selectedFuelProvider.notifier).select(f)),
                  const SizedBox(height: AppSpace.md),
                  data.when(
                    skipLoadingOnReload: true,
                    loading: () => const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator())),
                    error: (e, _) => ErrorView(error: e, onRetry: () => ref.invalidate(favoriteStationsProvider)),
                    data: (d) => Column(
                      children: [
                        for (final s in d.stations)
                          Padding(
                            padding: const EdgeInsets.fromLTRB(AppSpace.lg, 0, AppSpace.lg, AppSpace.sm),
                            child: Card(
                              child: Padding(
                                padding: const EdgeInsets.all(AppSpace.md),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      children: [
                                        Expanded(child: Text(Fmt.stationLabel(s), style: theme.textTheme.titleMedium)),
                                        IconButton(
                                          tooltip: 'Remover dos favoritos',
                                          onPressed: () => ref.read(favoritesProvider.notifier).toggle(s.id),
                                          icon: const Icon(Icons.star, color: AppColors.gold),
                                        ),
                                      ],
                                    ),
                                    Text(
                                      [
                                        s.address,
                                        s.city,
                                        if (user != null) Fmt.distance(Fmt.distanceBetween(user.latitude, user.longitude, s.lat, s.lng)),
                                      ].whereType<String>().join(' · '),
                                      style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                                    ),
                                    const SizedBox(height: AppSpace.sm),
                                    Builder(builder: (context) {
                                      final price = Fmt.priceFor(s, fuel);
                                      return price == null
                                          ? Text('Sem preço recente de ${fuel.label.toLowerCase()}.', style: theme.textTheme.bodyMedium)
                                          : Text.rich(TextSpan(children: [
                                              TextSpan(
                                                  text: Fmt.price(price.value, fuel),
                                                  style: theme.textTheme.headlineSmall?.copyWith(fontFeatures: tabular)),
                                              TextSpan(text: '  ${fuel.label} · ${Fmt.priceAge(price)}', style: theme.textTheme.bodySmall),
                                            ]));
                                    }),
                                    for (final drop in d.drops.where((x) => x.id == s.id && x.fuel == fuel))
                                      Container(
                                        margin: const EdgeInsets.only(top: AppSpace.sm),
                                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                        decoration: BoxDecoration(color: AppColors.buritiSoft, borderRadius: AppRadius.cardBorder),
                                        child: Text(
                                          'Baixou ${Fmt.price(-drop.diff)} desde ${Fmt.day(drop.previousOn)}',
                                          style: const TextStyle(color: AppColors.buriti, fontWeight: FontWeight.w700, fontFeatures: tabular),
                                        ),
                                      ),
                                    const SizedBox(height: AppSpace.sm),
                                    Wrap(spacing: AppSpace.sm, children: [
                                      FilledButton.icon(
                                        onPressed: () => RouteLinks.open(RouteLinks.google(s.lat, s.lng)),
                                        icon: const Icon(Icons.navigation_outlined, size: 18),
                                        label: const Text('Rota'),
                                      ),
                                      OutlinedButton.icon(
                                        onPressed: () {
                                          ref.read(focusedStationProvider.notifier).focus(s.id);
                                          context.go('/mapa');
                                        },
                                        icon: const Icon(Icons.map_outlined, size: 18),
                                        label: const Text('Ver no mapa'),
                                      ),
                                    ]),
                                  ],
                                ),
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
    );
  }
}

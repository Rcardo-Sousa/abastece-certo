import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/format/formatters.dart';
import '../../../core/format/links.dart';
import '../../../design_system/tokens.dart';
import '../../../design_system/widgets/fuel_chips.dart';
import '../../../design_system/widgets/states.dart';
import '../../preferences/models/vehicle.dart';
import '../../preferences/viewmodels/preferences_view_model.dart';
import '../../stations/models/station.dart';
import '../../stations/viewmodels/location_view_model.dart';
import '../../stations/viewmodels/map_view_model.dart';
import '../models/ranking.dart';
import '../viewmodels/ranking_view_model.dart';

/// Onde vale a pena abastecer: ordenado pelo custo real (calculado na API).
class RankingScreen extends ConsumerStatefulWidget {
  const RankingScreen({super.key});

  @override
  ConsumerState<RankingScreen> createState() => _RankingScreenState();
}

class _RankingScreenState extends ConsumerState<RankingScreen> {
  bool _showAll = false;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final fuel = ref.watch(selectedFuelProvider);
    final radius = ref.watch(rankingRadiusProvider);
    final location = ref.watch(locationProvider);
    final ranking = ref.watch(rankingProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Ranking')),
      body: RefreshIndicator(
        onRefresh: () => ref.refresh(rankingProvider.future),
        child: ListView(
          padding: const EdgeInsets.symmetric(vertical: AppSpace.lg),
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: AppSpace.lg),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Onde vale a pena abastecer', style: theme.textTheme.headlineSmall),
                  const SizedBox(height: 4),
                  Text('Pelo custo real: o abastecimento mais o combustível gasto para ir e voltar até o posto.',
                      style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                ],
              ),
            ),
            const SizedBox(height: AppSpace.md),
            FuelChips(selected: fuel, onChanged: (f) => ref.read(selectedFuelProvider.notifier).select(f)),
            const Padding(padding: EdgeInsets.all(AppSpace.lg), child: _VehicleSettings()),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: AppSpace.lg),
              child: SegmentedButton<int>(
                segments: [
                  for (final r in RankingRadiusViewModel.options) ButtonSegment(value: r, label: Text(Fmt.distance(r.toDouble()))),
                ],
                selected: {radius},
                showSelectedIcon: false,
                onSelectionChanged: (s) => ref.read(rankingRadiusProvider.notifier).select(s.first),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(AppSpace.lg, AppSpace.sm, AppSpace.lg, AppSpace.md),
              child: location.hasUser
                  ? Text('Distâncias a partir da sua localização.', style: theme.textTheme.bodySmall)
                  : Row(
                      children: [
                        Expanded(child: Text('Distâncias a partir do centro do mapa.', style: theme.textTheme.bodySmall)),
                        TextButton.icon(
                          onPressed: () => ref.read(locationProvider.notifier).locate(),
                          icon: const Icon(Icons.my_location, size: 18),
                          label: const Text('Usar minha localização'),
                        ),
                      ],
                    ),
            ),
            ranking.when(
              skipLoadingOnReload: true,
              loading: () => const Padding(padding: EdgeInsets.all(AppSpace.xl), child: Center(child: CircularProgressIndicator())),
              error: (e, _) => ErrorView(error: e, onRetry: () => ref.invalidate(rankingProvider)),
              data: (result) {
                if (result.items.isEmpty) {
                  return Padding(
                    padding: const EdgeInsets.all(AppSpace.lg),
                    child: EmptyState(
                      title: 'Sem preço recente neste raio',
                      message: 'Nenhum posto tem preço de ${fuel.label.toLowerCase()} dos últimos 15 dias. Aumente o raio ou informe um preço no mapa.',
                    ),
                  );
                }
                final items = _showAll ? result.items : result.items.take(10).toList();
                return Column(
                  children: [
                    for (final item in items)
                      Padding(
                        padding: const EdgeInsets.fromLTRB(AppSpace.lg, 0, AppSpace.lg, AppSpace.sm),
                        child: _RankingCard(item: item),
                      ),
                    if (!_showAll && result.items.length > 10)
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: AppSpace.lg),
                        child: OutlinedButton(
                          onPressed: () => setState(() => _showAll = true),
                          child: Text('Mostrar todos os ${result.items.length} postos'),
                        ),
                      ),
                  ],
                );
              },
            ),
            const Padding(padding: EdgeInsets.all(AppSpace.lg), child: _Methodology()),
          ],
        ),
      ),
    );
  }
}

class _VehicleSettings extends ConsumerWidget {
  const _VehicleSettings();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final vehicle = ref.watch(vehicleProvider);
    final vm = ref.read(vehicleProvider.notifier);
    double? parse(String v) => double.tryParse(v.replaceAll(',', '.'));
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Seu veículo', style: Theme.of(context).textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w700)),
        const SizedBox(height: AppSpace.sm),
        SegmentedButton<VehicleKind>(
          segments: const [
            ButtonSegment(value: VehicleKind.moto, label: Text('Moto'), icon: Icon(Icons.two_wheeler)),
            ButtonSegment(value: VehicleKind.carro, label: Text('Carro'), icon: Icon(Icons.directions_car_outlined)),
          ],
          selected: {vehicle.kind},
          showSelectedIcon: false,
          onSelectionChanged: (s) => vm.choose(s.first),
        ),
        const SizedBox(height: AppSpace.md),
        Row(
          children: [
            Expanded(
              child: TextFormField(
                key: ValueKey('km-${vehicle.kind}-${vehicle.kmPerLiter}'),
                initialValue: vehicle.kmPerLiter.toStringAsFixed(0),
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                decoration: const InputDecoration(labelText: 'Faz (km/l)'),
                onFieldSubmitted: (v) => vm.update(kmPerLiter: parse(v)),
              ),
            ),
            const SizedBox(width: AppSpace.md),
            Expanded(
              child: TextFormField(
                key: ValueKey('l-${vehicle.kind}-${vehicle.liters}'),
                initialValue: vehicle.liters.toStringAsFixed(0),
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                decoration: const InputDecoration(labelText: 'Abastece (litros)'),
                onFieldSubmitted: (v) => vm.update(liters: parse(v)),
              ),
            ),
          ],
        ),
      ],
    );
  }
}

class _RankingCard extends ConsumerWidget {
  const _RankingCard({required this.item});

  final RankedStation item;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final muted = theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant, fontFeatures: tabular);
    final first = item.rank == 1;
    final savings = item.savings > 0.009
        ? 'economiza ${Fmt.money(item.savings)}'
        : item.savings < -0.009
            ? '${Fmt.money(-item.savings)} a mais'
            : 'referência';
    final savingsColor = item.savings > 0.009
        ? AppColors.buriti
        : item.savings < -0.009
            ? AppColors.lateriteDeep
            : theme.colorScheme.onSurfaceVariant;

    return Card(
      shape: RoundedRectangleBorder(
        borderRadius: AppRadius.cardBorder,
        side: BorderSide(color: first ? AppColors.buriti : theme.colorScheme.outline, width: first ? 2 : 1),
      ),
      child: Padding(
        padding: const EdgeInsets.all(AppSpace.md),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CircleAvatar(
              radius: 20,
              backgroundColor: first ? AppColors.buriti : AppColors.stoneSoft,
              foregroundColor: first ? Colors.white : AppColors.ink,
              child: Text('${item.rank}', style: const TextStyle(fontWeight: FontWeight.w700, fontFeatures: tabular)),
            ),
            const SizedBox(width: AppSpace.md),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Text(Fmt.stationLabel(item), maxLines: 2, overflow: TextOverflow.ellipsis, style: theme.textTheme.titleMedium),
                      ),
                      const SizedBox(width: AppSpace.sm),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Text(Fmt.money(item.totalCost), style: theme.textTheme.titleLarge?.copyWith(fontFeatures: tabular)),
                          Text(savings,
                              style: theme.textTheme.bodySmall?.copyWith(color: savingsColor, fontWeight: FontWeight.w700)),
                        ],
                      ),
                    ],
                  ),
                  const SizedBox(height: 2),
                  Text('${Fmt.price(item.price)} na bomba · ${Fmt.distance(item.distanceMeters)} · ${item.city ?? ''}', style: muted),
                  Text(
                    '${Fmt.money(item.fillCost)} + ${Fmt.money(item.tripCost)} de trajeto · '
                    '${item.source == PriceSource.anp ? 'ANP' : 'motorista'}, ${Fmt.day(item.collectedOn)}'
                    '${item.highConfidence ? '' : ' (há ${item.ageDays} dias)'}',
                    style: muted,
                  ),
                  const SizedBox(height: AppSpace.sm),
                  Wrap(
                    spacing: AppSpace.sm,
                    children: [
                      FilledButton.icon(
                        onPressed: () => RouteLinks.open(RouteLinks.google(item.lat, item.lng)),
                        icon: const Icon(Icons.navigation_outlined, size: 18),
                        label: const Text('Rota'),
                      ),
                      OutlinedButton.icon(
                        onPressed: () {
                          ref.read(focusedStationProvider.notifier).focus(item.id);
                          context.go('/mapa');
                        },
                        icon: const Icon(Icons.map_outlined, size: 18),
                        label: const Text('Ver no mapa'),
                      ),
                    ],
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

class _Methodology extends ConsumerWidget {
  const _Methodology();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final vehicle = ref.watch(vehicleProvider);
    final fuel = ref.watch(selectedFuelProvider);
    final style = Theme.of(context).textTheme.bodyMedium?.copyWith(color: Theme.of(context).colorScheme.onSurfaceVariant);
    final steps = [
      'Entram só postos com preço de ${fuel.label.toLowerCase()} coletado nos últimos 15 dias, pela ANP ou por motoristas.',
      'Custo real = litros × preço + combustível gasto para ir e voltar até o posto (2 × distância ÷ km por litro × preço).',
      'A economia compara com o posto com preço mais próximo de você: o que você gastaria sem consultar o app.',
      'É uma estimativa com o consumo e os litros que você informou (${vehicle.kmPerLiter.toStringAsFixed(0)} km/l, '
          '${vehicle.liters.toStringAsFixed(0)} litros). A distância é em linha reta.',
      'Preços com até 7 dias têm confiança alta; de 8 a 15 dias, mostramos há quantos dias foram coletados.',
    ];
    return Card(
      child: ExpansionTile(
        shape: const Border(),
        title: const Text('Como o ranking é calculado', style: TextStyle(fontWeight: FontWeight.w700)),
        childrenPadding: const EdgeInsets.fromLTRB(AppSpace.lg, 0, AppSpace.lg, AppSpace.lg),
        children: [
          for (final (i, s) in steps.indexed)
            Padding(padding: const EdgeInsets.only(bottom: 6), child: Text('${i + 1}. $s', style: style)),
          Text('Fontes: Levantamento de Preços da ANP, cadastro de revendedores da ANP e preços informados por motoristas.',
              style: Theme.of(context).textTheme.bodySmall),
        ],
      ),
    );
  }
}

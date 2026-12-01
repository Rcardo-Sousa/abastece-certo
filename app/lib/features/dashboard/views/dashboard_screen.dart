import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/format/formatters.dart';
import '../../../design_system/tokens.dart';
import '../../../design_system/widgets/fuel_chips.dart';
import '../../../design_system/widgets/price_history_chart.dart';
import '../../../design_system/widgets/states.dart';
import '../../preferences/viewmodels/preferences_view_model.dart';
import '../../stations/models/fuel.dart';
import '../models/dashboard.dart';
import '../viewmodels/dashboard_view_model.dart';

/// Painel de preços adaptado ao celular: os mesmos números da web, em coluna.
class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final filter = ref.watch(dashboardFilterProvider);
    final fuel = ref.watch(selectedFuelProvider);
    final data = ref.watch(dashboardProvider);
    final vm = ref.read(dashboardFilterProvider.notifier);

    return Scaffold(
      appBar: AppBar(title: const Text('Painel')),
      body: RefreshIndicator(
        onRefresh: () => ref.refresh(dashboardProvider.future),
        child: ListView(
          padding: const EdgeInsets.symmetric(vertical: AppSpace.lg),
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: AppSpace.lg),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text('Painel de preços', style: theme.textTheme.headlineSmall),
                  Text('Pesquisa semanal da ANP e envios dos motoristas.',
                      style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                  const SizedBox(height: AppSpace.md),
                  SegmentedButton<int>(
                    segments: [
                      for (final e in DashboardFilterViewModel.periods.entries) ButtonSegment(value: e.key, label: Text(e.value)),
                    ],
                    selected: {filter.days},
                    showSelectedIcon: false,
                    onSelectionChanged: (s) => vm.setDays(s.first),
                  ),
                  const SizedBox(height: AppSpace.sm),
                  SegmentedButton<String>(
                    segments: const [
                      ButtonSegment(value: '', label: Text('Cuiabá e VG')),
                      ButtonSegment(value: 'Cuiabá', label: Text('Cuiabá')),
                      ButtonSegment(value: 'Várzea Grande', label: Text('VG')),
                    ],
                    selected: {filter.city ?? ''},
                    showSelectedIcon: false,
                    onSelectionChanged: (s) => vm.setCity(s.first.isEmpty ? null : s.first),
                  ),
                ],
              ),
            ),
            const SizedBox(height: AppSpace.md),
            FuelChips(selected: fuel, onChanged: (f) => ref.read(selectedFuelProvider.notifier).select(f)),
            const SizedBox(height: AppSpace.md),
            data.when(
              skipLoadingOnReload: true,
              loading: () => const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator())),
              error: (e, _) => ErrorView(error: e, onRetry: () => ref.invalidate(dashboardProvider)),
              data: (d) => Padding(
                padding: const EdgeInsets.symmetric(horizontal: AppSpace.lg),
                child: _DashboardBody(data: d, fuel: fuel, days: filter.days),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _DashboardBody extends StatelessWidget {
  const _DashboardBody({required this.data, required this.fuel, required this.days});

  final Dashboard data;
  final Fuel fuel;
  final int days;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final muted = theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant, fontFeatures: tabular);
    final stats = data.fuels.where((f) => f.fuel == fuel).firstOrNull;
    final history = [
      for (final p in data.history.where((p) => p.fuel == fuel))
        ChartPoint(date: p.week, value: p.average, low: p.min, high: p.max, count: p.stations),
    ];
    final fuels = [...data.fuels]..sort((a, b) => a.fuel.index.compareTo(b.fuel.index));
    const gap = SizedBox(height: AppSpace.md);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(AppSpace.lg),
            child: Text(
              '${data.stations} postos no mapa · ${data.withPrice} com preço no período · '
              '${data.fresh} atualizados na última semana'
              '${stats != null ? ' · ${fuel.label} de ${Fmt.price(stats.min, fuel)} a ${Fmt.price(stats.max, fuel)}, média ${Fmt.price(stats.average, fuel)}' : ''}',
              style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w600, height: 1.4, fontFeatures: tabular),
            ),
          ),
        ),
        gap,
        SectionCard(
          title: '${fuel.label} semana a semana',
          subtitle: 'Linha: média da semana. Faixa: do menor ao maior preço. Ponto vazado: menos de 5 postos na semana.',
          child: PriceHistoryChart(points: history, height: 200),
        ),
        gap,
        SectionCard(
          title: 'Combustíveis lado a lado',
          subtitle: 'Último preço de cada posto no período. GNV em R\$/m³.',
          child: Column(
            children: [
              for (final f in fuels)
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  dense: true,
                  title: Text(f.fuel.label,
                      style: TextStyle(fontWeight: FontWeight.w700, color: f.fuel == fuel ? AppColors.laterite : null)),
                  subtitle: Text(f.max > f.min ? '${Fmt.price(f.min)} a ${Fmt.price(f.max)}' : '${f.stations} postos', style: muted),
                  trailing: Text('${Fmt.price(f.average, f.fuel)} média',
                      style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w700, fontFeatures: tabular)),
                ),
            ],
          ),
        ),
        gap,
        SectionCard(
          title: 'Postos por cidade',
          subtitle: 'Com preço de ${fuel.label.toLowerCase()} no período.',
          child: Column(
            children: [
              for (final c in data.byCity)
                Padding(
                  padding: const EdgeInsets.only(bottom: AppSpace.md),
                  child: MeterRow(
                    label: c.city,
                    value: c.withPrice,
                    total: c.stations,
                    detail: c.average != null ? 'média ${Fmt.price(c.average!)}' : null,
                  ),
                ),
            ],
          ),
        ),
        gap,
        SectionCard(
          title: 'Atualização dos dados',
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              MeterRow(label: 'Preço na semana', value: data.fresh, total: data.stations),
              const SizedBox(height: AppSpace.md),
              Text('Última coleta da ANP: ${data.lastAnpCollection != null ? Fmt.day(data.lastAnpCollection!) : 'nenhuma no período'}', style: muted),
              Text('Último preço de motorista: ${data.lastDriverReport != null ? Fmt.timeAgo(data.lastDriverReport!) : 'nenhum no período'}', style: muted),
              Text('No período: ${data.anpPrices} preços da ANP e ${data.driverPrices} de motoristas.', style: muted),
              const SizedBox(height: AppSpace.sm),
              Text('A ANP pesquisa cerca de 36 postos por semana na região; o resto depende dos motoristas.', style: muted),
            ],
          ),
        ),
        gap,
        SectionCard(
          title: 'Maiores quedas de preço',
          subtitle: 'Último preço do posto comparado com o anterior.',
          child: data.drops.isEmpty
              ? Text('Nenhuma queda de R\$ 0,05 ou mais no período.', style: muted)
              : Column(
                  children: [
                    for (final drop in data.drops)
                      ListTile(
                        contentPadding: EdgeInsets.zero,
                        dense: true,
                        title: Text(drop.name ?? 'Posto sem nome', style: const TextStyle(fontWeight: FontWeight.w700)),
                        subtitle: Text(
                          '${drop.city ?? ''} · ${drop.fuel.label} · ${Fmt.price(drop.previous)} (${Fmt.day(drop.previousOn)}) '
                          '→ ${Fmt.price(drop.current)} (${Fmt.day(drop.collectedOn)})',
                          style: muted,
                        ),
                        trailing: Text('−${Fmt.price(-drop.diff)}',
                            style: const TextStyle(color: AppColors.buriti, fontWeight: FontWeight.w700, fontFeatures: tabular)),
                      ),
                  ],
                ),
        ),
        gap,
        Text('Fontes: ANP (preços e cadastro), OpenStreetMap e motoristas do Abastece Certo.', style: muted),
        const SizedBox(height: AppSpace.xl),
      ],
    );
  }
}

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';

import '../../../core/errors/app_exception.dart';
import '../../../core/format/formatters.dart';
import '../../../core/format/links.dart';
import '../../../design_system/tokens.dart';
import '../../../design_system/widgets/price_history_chart.dart';
import '../../favorites/viewmodels/favorites_view_model.dart';
import '../models/fuel.dart';
import '../models/station.dart';
import '../viewmodels/map_view_model.dart';
import '../viewmodels/station_detail_view_model.dart';

enum _Mode { details, report, rate }

/// Detalhes do posto: preços com fonte e idade, comparação com vizinhos, nota,
/// histórico e ações (rota, Waze, favoritar, informar preço, avaliar).
class StationDetailSheet extends ConsumerStatefulWidget {
  const StationDetailSheet({
    super.key,
    required this.station,
    required this.fuel,
    required this.origin,
    required this.originIsUser,
    required this.scrollController,
    required this.onOpenStation,
  });

  final Station station;
  final Fuel fuel;

  /// De onde a distância é medida (o motorista, ou o centro do mapa sem localização).
  final LatLng origin;
  final bool originIsUser;
  final ScrollController scrollController;
  final ValueChanged<String> onOpenStation;

  @override
  ConsumerState<StationDetailSheet> createState() => _StationDetailSheetState();
}

class _StationDetailSheetState extends ConsumerState<StationDetailSheet> {
  _Mode _mode = _Mode.details;

  void _done(String message) {
    setState(() => _mode = _Mode.details);
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final s = widget.station;
    final distance = Fmt.distanceBetween(widget.origin.latitude, widget.origin.longitude, s.lat, s.lng);
    final subtitle = [
      if (s.brand != null && s.brand != s.name) Fmt.brandLabel(s.brand!),
      s.city,
      '${Fmt.distance(distance)} ${widget.originIsUser ? 'de você' : 'do centro do mapa'}',
    ].whereType<String>().join(' · ');

    return ListView(
      controller: widget.scrollController,
      padding: const EdgeInsets.fromLTRB(AppSpace.lg, 0, AppSpace.lg, AppSpace.xl),
      children: [
        Text(Fmt.stationLabel(s), style: theme.textTheme.headlineSmall),
        const SizedBox(height: 2),
        Text(subtitle, style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant, fontFeatures: tabular)),
        if (s.address != null)
          Text(s.address!, style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
        const SizedBox(height: AppSpace.lg),
        switch (_mode) {
          _Mode.report => _ReportPriceForm(
              station: s,
              initialFuel: widget.fuel,
              onCancel: () => setState(() => _mode = _Mode.details),
              onDone: () => _done('Obrigado! Seu preço já aparece para os outros motoristas.'),
            ),
          _Mode.rate => _RateForm(
              station: s,
              onCancel: () => setState(() => _mode = _Mode.details),
              onDone: () => _done('Obrigado pela avaliação!'),
            ),
          _Mode.details => _Details(
              station: s,
              fuel: widget.fuel,
              onReport: () => setState(() => _mode = _Mode.report),
              onRate: () => setState(() => _mode = _Mode.rate),
              onOpenStation: widget.onOpenStation,
            ),
        },
      ],
    );
  }
}

class _Details extends ConsumerWidget {
  const _Details({required this.station, required this.fuel, required this.onReport, required this.onRate, required this.onOpenStation});

  final Station station;
  final Fuel fuel;
  final VoidCallback onReport;
  final VoidCallback onRate;
  final ValueChanged<String> onOpenStation;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final favorite = ref.watch(favoritesProvider).contains(station.id);
    final averages = ref.watch(averagesProvider).value ?? const [];
    final detail = ref.watch(stationDetailProvider((station.id, fuel)));
    final prices = [...station.prices]..sort((a, b) => a.fuel.index.compareTo(b.fuel.index));

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          children: [
            Expanded(
              child: FilledButton.icon(
                onPressed: () => RouteLinks.open(RouteLinks.google(station.lat, station.lng)),
                icon: const Icon(Icons.navigation_outlined),
                label: const Text('Rota'),
              ),
            ),
            const SizedBox(width: AppSpace.sm),
            OutlinedButton(onPressed: () => RouteLinks.open(RouteLinks.waze(station.lat, station.lng)), child: const Text('Waze')),
            const SizedBox(width: AppSpace.sm),
            IconButton.outlined(
              onPressed: () => ref.read(favoritesProvider.notifier).toggle(station.id),
              isSelected: favorite,
              tooltip: favorite ? 'Remover dos favoritos' : 'Salvar nos favoritos',
              icon: const Icon(Icons.star_outline),
              selectedIcon: const Icon(Icons.star, color: AppColors.gold),
            ),
          ],
        ),
        const SizedBox(height: AppSpace.xl),
        Text('Preços', style: theme.textTheme.titleMedium),
        const SizedBox(height: AppSpace.sm),
        if (prices.isEmpty)
          Text('Nenhum preço nos últimos 30 dias. Quem abastecer aqui pode informar.',
              style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant))
        else
          Card(
            child: Column(
              children: [
                for (final (i, p) in prices.indexed) ...[
                  if (i > 0) const Divider(height: 1),
                  _PriceRow(price: p, highlighted: p.fuel == fuel, average: averageFor(averages, p.fuel)),
                ],
              ],
            ),
          ),
        const SizedBox(height: AppSpace.sm),
        Fmt.hasRecentPrice(station)
            ? OutlinedButton(onPressed: onReport, child: const Text('Informar preço'))
            : FilledButton(
                style: FilledButton.styleFrom(backgroundColor: AppColors.gold, foregroundColor: AppColors.ink),
                onPressed: onReport,
                child: const Text('Sabe o preço? Informe'),
              ),
        const SizedBox(height: AppSpace.xl),
        detail.when(
          loading: () => const LinearProgressIndicator(),
          error: (_, _) => const SizedBox.shrink(),
          data: (d) => Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (d.comparison != null) _ComparisonCard(fuel: fuel, comparison: d.comparison!, onOpen: onOpenStation),
              const SizedBox(height: AppSpace.xl),
              Text('${fuel.label} nos últimos 6 meses', style: theme.textTheme.titleMedium),
              const SizedBox(height: AppSpace.md),
              PriceHistoryChart(
                points: [
                  for (final p in d.history.where((p) => p.fuel == fuel)) ChartPoint(date: p.collectedOn, value: p.value),
                ],
                height: 160,
              ),
            ],
          ),
        ),
        const SizedBox(height: AppSpace.xl),
        Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Avaliação dos motoristas', style: theme.textTheme.titleMedium),
                  Text(Fmt.rating(station.rating),
                      style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                ],
              ),
            ),
            OutlinedButton(onPressed: onRate, child: const Text('Avaliar')),
          ],
        ),
      ],
    );
  }
}

class _PriceRow extends StatelessWidget {
  const _PriceRow({required this.price, required this.highlighted, required this.average});

  final StationPrice price;
  final bool highlighted;
  final double? average;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final stale = Fmt.isStale(price.collectedOn);
    final comparison = stale ? null : Fmt.compareToAverage(price.value, average);
    final cheaper = average != null && price.value < average! - 0.009;
    final muted = theme.colorScheme.onSurfaceVariant;
    return Container(
      color: highlighted ? AppColors.goldSoft.withValues(alpha: 0.6) : null,
      padding: const EdgeInsets.symmetric(horizontal: AppSpace.md, vertical: 10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(price.fuel.label,
                    style: theme.textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.w700, color: stale ? muted : null)),
              ),
              Text(Fmt.price(price.value, price.fuel),
                  style: theme.textTheme.titleMedium?.copyWith(fontFeatures: tabular, color: stale ? muted : null)),
            ],
          ),
          Text.rich(
            TextSpan(
              text: '${Fmt.priceAge(price)}${stale ? ' · antigo' : ''}',
              children: [
                if (comparison != null)
                  TextSpan(
                    text: ' · $comparison',
                    style: TextStyle(color: cheaper ? AppColors.buriti : null, fontWeight: cheaper ? FontWeight.w700 : null),
                  ),
              ],
            ),
            style: theme.textTheme.bodySmall?.copyWith(color: muted),
          ),
        ],
      ),
    );
  }
}

class _ComparisonCard extends StatelessWidget {
  const _ComparisonCard({required this.fuel, required this.comparison, required this.onOpen});

  final Fuel fuel;
  final Comparison comparison;
  final ValueChanged<String> onOpen;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final c = comparison;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(AppSpace.md),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('${fuel.label} perto daqui', style: theme.textTheme.titleMedium),
            const SizedBox(height: 4),
            if (c.rank == 1)
              Text('O mais barato entre ${c.total} postos com preço num raio de ${Fmt.distance(c.radius)}.',
                  style: theme.textTheme.bodyMedium)
            else ...[
              Text(
                '${c.rank}º mais barato de ${c.total} postos num raio de ${Fmt.distance(c.radius)}. '
                'O mais barato é ${c.cheapestName ?? 'Posto sem nome'}, ${Fmt.price(c.cheapestValue)}, '
                'a ${Fmt.distance(c.cheapestDistance)} daqui.',
                style: theme.textTheme.bodyMedium?.copyWith(fontFeatures: tabular),
              ),
              TextButton(onPressed: () => onOpen(c.cheapestId), child: const Text('Ver o mais barato')),
            ],
          ],
        ),
      ),
    );
  }
}

/// Informar o preço da bomba: combustível, valor e confirmação se fugir da média.
class _ReportPriceForm extends ConsumerStatefulWidget {
  const _ReportPriceForm({required this.station, required this.initialFuel, required this.onCancel, required this.onDone});

  final Station station;
  final Fuel initialFuel;
  final VoidCallback onCancel;
  final VoidCallback onDone;

  @override
  ConsumerState<_ReportPriceForm> createState() => _ReportPriceFormState();
}

class _ReportPriceFormState extends ConsumerState<_ReportPriceForm> {
  late Fuel _fuel = widget.initialFuel;
  final _text = TextEditingController();
  String? _error;
  String? _warning;
  bool _sending = false;

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  StationPrice? get _current {
    for (final p in widget.station.prices) {
      if (p.fuel == _fuel && !Fmt.isStale(p.collectedOn)) return p;
    }
    return null;
  }

  Future<void> _submit({bool confirmed = false}) async {
    final value = Fmt.parsePriceInput(_text.text);
    if (value == null) {
      setState(() => _error = 'Digite o preço por litro, entre R\$ 2 e R\$ 15. Ex.: 6,49');
      return;
    }
    final average = averageFor(ref.read(averagesProvider).value ?? const [], _fuel);
    if (!confirmed && _warning == null && Fmt.isSuspicious(value, average)) {
      setState(() {
        _error = null;
        _warning = '${Fmt.price(value)} está bem longe da média da região (${Fmt.price(average!)}). Confere o valor?';
      });
      return;
    }
    setState(() {
      _sending = true;
      _error = null;
    });
    try {
      await ref.read(stationActionsProvider).reportPrice(widget.station.id, _fuel, value);
      widget.onDone();
    } on AppException catch (e) {
      setState(() => _error = e is ServerException && e.isRateLimited ? 'Muitos envios seguidos. Tente de novo em alguns minutos.' : e.message);
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final current = _current;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text('Quanto está na bomba?', style: theme.textTheme.titleLarge),
        const SizedBox(height: AppSpace.md),
        Wrap(
          spacing: AppSpace.sm,
          runSpacing: AppSpace.sm,
          children: [
            for (final f in Fuel.values)
              ChoiceChip(
                label: Text(f.shortLabel),
                selected: f == _fuel,
                showCheckmark: false,
                labelStyle: TextStyle(
                    fontWeight: FontWeight.w700, color: f == _fuel ? theme.colorScheme.surface : theme.colorScheme.onSurface),
                onSelected: (_) => setState(() {
                  _fuel = f;
                  _warning = null;
                }),
              ),
          ],
        ),
        if (current != null) ...[
          const SizedBox(height: AppSpace.md),
          Card(
            child: ListTile(
              title: Text('Atual: ${Fmt.price(current.value, current.fuel)}', style: const TextStyle(fontFeatures: tabular)),
              subtitle: Text(Fmt.priceAge(current)),
              trailing: OutlinedButton(
                onPressed: _sending
                    ? null
                    : () {
                        _text.text = current.value.toString().replaceAll('.', ',');
                        _submit(confirmed: true);
                      },
                child: const Text('Continua'),
              ),
            ),
          ),
        ],
        const SizedBox(height: AppSpace.md),
        TextField(
          controller: _text,
          autofocus: true,
          keyboardType: const TextInputType.numberWithOptions(decimal: true),
          style: theme.textTheme.titleLarge?.copyWith(fontFeatures: tabular),
          decoration: InputDecoration(
            prefixText: r'R$ ',
            hintText: '6,49',
            labelText: _fuel == Fuel.gnv ? 'Preço (R\$/m³)' : 'Preço (R\$/litro)',
          ),
          onChanged: (_) => setState(() => _warning = null),
          onSubmitted: (_) => _submit(),
        ),
        if (_error != null || _warning != null) ...[
          const SizedBox(height: AppSpace.sm),
          Text(_error ?? _warning!,
              style: theme.textTheme.bodyMedium?.copyWith(
                  fontWeight: FontWeight.w700, color: _error != null ? theme.colorScheme.error : AppColors.lateriteDeep)),
        ],
        const SizedBox(height: AppSpace.lg),
        Row(
          children: [
            Expanded(child: OutlinedButton(onPressed: widget.onCancel, child: const Text('Cancelar'))),
            const SizedBox(width: AppSpace.md),
            Expanded(
              child: FilledButton(
                onPressed: _sending ? null : _submit,
                child: Text(_sending ? 'Enviando…' : (_warning != null ? 'Sim, enviar' : 'Enviar preço')),
              ),
            ),
          ],
        ),
        const SizedBox(height: AppSpace.sm),
        Text('Aparece para todos como “motorista”, com a hora do envio.',
            style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
      ],
    );
  }
}

/// Nota de 1 a 5 estrelas; um toque envia.
class _RateForm extends ConsumerStatefulWidget {
  const _RateForm({required this.station, required this.onCancel, required this.onDone});

  final Station station;
  final VoidCallback onCancel;
  final VoidCallback onDone;

  @override
  ConsumerState<_RateForm> createState() => _RateFormState();
}

class _RateFormState extends ConsumerState<_RateForm> {
  static const _labels = ['Péssimo', 'Ruim', 'Regular', 'Bom', 'Ótimo'];
  bool _sending = false;
  String? _error;

  Future<void> _rate(int stars) async {
    setState(() {
      _sending = true;
      _error = null;
    });
    try {
      await ref.read(stationActionsProvider).rate(widget.station.id, stars);
      widget.onDone();
    } on AppException catch (e) {
      setState(() => _error = e is ServerException && e.isRateLimited ? 'Muitos envios seguidos. Tente de novo em alguns minutos.' : e.message);
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text('Como foi abastecer aqui?', style: theme.textTheme.titleLarge),
        Text('Atendimento, bomba certa, combustível. Hoje: ${Fmt.rating(widget.station.rating)}.',
            style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
        const SizedBox(height: AppSpace.lg),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            for (var i = 1; i <= 5; i++)
              IconButton(
                iconSize: 40,
                tooltip: '$i ${i == 1 ? 'estrela' : 'estrelas'}: ${_labels[i - 1]}',
                onPressed: _sending ? null : () => _rate(i),
                icon: const Icon(Icons.star_rounded, color: AppColors.gold),
              ),
          ],
        ),
        if (_error != null) Text(_error!, style: TextStyle(color: theme.colorScheme.error, fontWeight: FontWeight.w700)),
        const SizedBox(height: AppSpace.md),
        OutlinedButton(onPressed: widget.onCancel, child: const Text('Cancelar')),
      ],
    );
  }
}

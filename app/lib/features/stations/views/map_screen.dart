import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_map_marker_cluster/flutter_map_marker_cluster.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../app/env.dart';
import '../../../core/format/formatters.dart';
import '../../../core/format/links.dart';
import '../../../design_system/tokens.dart';
import '../../../design_system/widgets/brand_symbol.dart';
import '../../../design_system/widgets/fuel_chips.dart';
import '../../preferences/viewmodels/preferences_view_model.dart';
import '../../ranking/models/ranking.dart';
import '../models/station.dart';
import '../repositories/stations_repository.dart';
import '../viewmodels/location_view_model.dart';
import '../viewmodels/map_view_model.dart';
import 'station_detail_sheet.dart';
import 'station_search_delegate.dart';
import 'widgets/price_pill.dart';

/// Tela principal: preços no mapa, anéis de distância e o melhor custo à mão.
class MapScreen extends ConsumerStatefulWidget {
  const MapScreen({super.key});

  @override
  ConsumerState<MapScreen> createState() => _MapScreenState();
}

class _MapScreenState extends ConsumerState<MapScreen> {
  static const _rings = [1000.0, 2000.0, 5000.0];

  /// O mapa é o chão, não o assunto: tons de cinza para o preço aparecer primeiro.
  static const _grayscale = ColorFilter.matrix([
    0.2126, 0.7152, 0.0722, 0, 8, //
    0.2126, 0.7152, 0.0722, 0, 8,
    0.2126, 0.7152, 0.0722, 0, 8,
    0, 0, 0, 1, 0,
  ]);

  final _map = MapController();
  Timer? _debounce;
  String? _selectedId;

  @override
  void dispose() {
    _debounce?.cancel();
    _map.dispose();
    super.dispose();
  }

  void _onMapEvent(MapEvent event) {
    if (event is! MapEventMoveEnd && event is! MapEventFlingAnimationEnd && event is! MapEventDoubleTapZoomEnd) return;
    final camera = event.camera;
    // Só o motorista arrastando muda a referência; "ir até o posto" não.
    if (event.source != MapEventSource.mapController) {
      ref.read(locationProvider.notifier).setMapCenter(camera.center);
    }
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 300), () {
      final radius = const Distance().as(LengthUnit.Meter, camera.center, camera.visibleBounds.northEast);
      ref.read(mapViewModelProvider.notifier).loadAround(camera.center, radius);
    });
  }

  /// Primeira carga depois do primeiro quadro: antes disso o mapa ainda não tem
  /// tamanho e a área visível sairia com raio quase zero.
  void _onReady() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final camera = _map.camera;
      final radius = const Distance().as(LengthUnit.Meter, camera.center, camera.visibleBounds.northEast);
      ref.read(mapViewModelProvider.notifier).loadAround(camera.center, math.max(radius, 5000));
    });
  }

  Future<void> _locate() async {
    final position = await ref.read(locationProvider.notifier).locate();
    if (position != null) {
      _map.move(position, 14);
    } else if (mounted) {
      final message = ref.read(locationProvider).message;
      if (message != null) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
    }
  }

  Future<void> _openById(String id) async {
    final stations = ref.read(mapViewModelProvider).stations;
    Station? station = stations.where((s) => s.id == id).firstOrNull;
    station ??= (await ref.read(stationsRepositoryProvider).byIds([id])).firstOrNull;
    if (station != null && mounted) _open(station);
  }

  Future<void> _open(Station station) async {
    final location = ref.read(locationProvider);
    // A referência fica parada enquanto o posto está aberto (o mapa vai até ele).
    final origin = location.reference;
    setState(() => _selectedId = station.id);
    _map.move(LatLng(station.lat, station.lng), math.max(_map.camera.zoom, 15));
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      builder: (context) => DraggableScrollableSheet(
        expand: false,
        initialChildSize: 0.62,
        minChildSize: 0.3,
        maxChildSize: 0.95,
        builder: (context, controller) => StationDetailSheet(
          station: station,
          fuel: ref.read(selectedFuelProvider),
          origin: origin,
          originIsUser: location.hasUser,
          scrollController: controller,
          onOpenStation: (id) {
            Navigator.of(context).pop();
            _openById(id);
          },
        ),
      ),
    );
    if (mounted) setState(() => _selectedId = null);
  }

  Future<void> _search() async {
    final result = await showSearch(context: context, delegate: StationSearchDelegate(ref.read(stationsRepositoryProvider)));
    if (result != null) _openById(result.id);
  }

  @override
  Widget build(BuildContext context) {
    ref.listen<String?>(focusedStationProvider, (_, id) {
      if (id == null) return;
      ref.read(focusedStationProvider.notifier).clear();
      _openById(id);
    });

    final theme = Theme.of(context);
    final fuel = ref.watch(selectedFuelProvider);
    final stations = ref.watch(visibleStationsProvider);
    final mapState = ref.watch(mapViewModelProvider);
    final location = ref.watch(locationProvider);
    final best = ref.watch(bestValueProvider);
    final bestId = best.value?.best?.id;
    final origin = location.reference;

    final prices = <String, double?>{for (final s in stations) s.id: Fmt.priceFor(s, fuel)?.value};
    final markers = [
      for (final s in stations)
        Marker(
          key: ValueKey(s.id),
          point: LatLng(s.lat, s.lng),
          width: prices[s.id] == null ? 24 : 64,
          height: 32,
          child: Semantics(
            button: true,
            label: '${Fmt.stationLabel(s)}${prices[s.id] != null ? ', ${Fmt.price(prices[s.id]!)}' : ', sem preço'}',
            child: GestureDetector(
              onTap: () => _open(s),
              child: PricePill(price: prices[s.id], best: s.id == bestId, selected: s.id == _selectedId),
            ),
          ),
        ),
    ];
    final priced = stations.where((s) => prices[s.id] != null).length;

    return Scaffold(
      appBar: AppBar(
        title: const BrandLogo(),
        actions: [IconButton(tooltip: 'Buscar posto', onPressed: _search, icon: const Icon(Icons.search))],
      ),
      floatingActionButton: FloatingActionButton(
        tooltip: 'Usar minha localização',
        backgroundColor: theme.colorScheme.surfaceContainerLowest,
        foregroundColor: theme.colorScheme.onSurface,
        onPressed: location.locating ? null : _locate,
        child: location.locating
            ? const SizedBox.square(dimension: 22, child: CircularProgressIndicator(strokeWidth: 2.5))
            : const Icon(Icons.my_location),
      ),
      floatingActionButtonLocation: FloatingActionButtonLocation.endFloat,
      body: Stack(
        children: [
          FlutterMap(
            mapController: _map,
            options: MapOptions(
              initialCenter: defaultCenter,
              initialZoom: 13,
              minZoom: 10,
              maxZoom: 18,
              onMapEvent: _onMapEvent,
              onMapReady: _onReady,
              interactionOptions: const InteractionOptions(flags: InteractiveFlag.all & ~InteractiveFlag.rotate),
            ),
            children: [
              TileLayer(
                urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                userAgentPackageName: Env.userAgentPackage,
                tileBuilder: (context, tile, _) => ColorFiltered(colorFilter: _grayscale, child: tile),
              ),
              CircleLayer(
                circles: [
                  for (final r in _rings)
                    CircleMarker(
                      point: origin,
                      radius: r,
                      useRadiusInMeter: true,
                      color: Colors.transparent,
                      borderColor: AppColors.laterite.withValues(alpha: location.hasUser ? 0.8 : 0.5),
                      borderStrokeWidth: 2,
                    ),
                  if (location.user != null && location.accuracy != null)
                    CircleMarker(
                      point: location.user!,
                      radius: location.accuracy!,
                      useRadiusInMeter: true,
                      color: const Color(0x141F5FBF),
                      borderColor: const Color(0x661F5FBF),
                      borderStrokeWidth: 1,
                    ),
                ],
              ),
              MarkerLayer(
                markers: [
                  for (final r in _rings)
                    Marker(
                      point: LatLng(origin.latitude + r / 111320, origin.longitude),
                      width: 48,
                      height: 20,
                      child: _RingLabel('${(r / 1000).round()} km'),
                    ),
                ],
              ),
              MarkerClusterLayerWidget(
                options: MarkerClusterLayerOptions(
                  markers: markers,
                  maxClusterRadius: 48,
                  disableClusteringAtZoom: 14,
                  size: const Size(76, 30),
                  showPolygon: false,
                  builder: (context, group) {
                    final values = group.map((m) => prices[(m.key as ValueKey<String>).value]).whereType<double>();
                    return ClusterPill(count: group.length, minPrice: values.isEmpty ? null : values.reduce(math.min));
                  },
                ),
              ),
              if (location.user != null)
                MarkerLayer(markers: [
                  Marker(point: location.user!, width: 22, height: 22, child: const _UserDot()),
                ]),
              RichAttributionWidget(
                alignment: AttributionAlignment.bottomLeft,
                attributions: [
                  TextSourceAttribution('OpenStreetMap',
                      onTap: () => launchUrl(Uri.parse('https://www.openstreetmap.org/copyright'))),
                  const TextSourceAttribution('Preços e cadastro: ANP', prependCopyright: false),
                ],
              ),
            ],
          ),
          Positioned(
            top: 0,
            left: 0,
            right: 0,
            child: Container(
              color: theme.colorScheme.surface.withValues(alpha: 0.92),
              padding: const EdgeInsets.symmetric(vertical: AppSpace.sm),
              child: FuelChips(
                selected: fuel,
                onChanged: (f) => ref.read(selectedFuelProvider.notifier).select(f),
                leading: [
                  const SizedBox(width: AppSpace.xs),
                  FilterChip(
                    label: const Text('Só com preço'),
                    selected: mapState.onlyPriced,
                    onSelected: (_) => ref.read(mapViewModelProvider.notifier).toggleOnlyPriced(),
                  ),
                  const SizedBox(width: AppSpace.sm),
                  FilterChip(
                    label: const Text('Abaixo da média'),
                    selected: mapState.belowAverage,
                    onSelected: (_) => ref.read(mapViewModelProvider.notifier).toggleBelowAverage(),
                  ),
                ],
              ),
            ),
          ),
          Positioned(
            left: AppSpace.md,
            right: 88,
            bottom: AppSpace.md,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                _StatusPill(
                  text: mapState.error != null
                      ? 'Não foi possível carregar os postos.'
                      : mapState.loading
                          ? 'Buscando postos…'
                          : '${stations.length} postos · $priced com preço',
                  error: mapState.error != null,
                ),
                const SizedBox(height: AppSpace.sm),
                _BestValueCard(result: best, fromUser: location.hasUser, fuelLabel: fuel.label, onOpen: _openById),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _RingLabel extends StatelessWidget {
  const _RingLabel(this.text);

  final String text;

  @override
  Widget build(BuildContext context) => Center(
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1),
          decoration: BoxDecoration(color: AppColors.laterite, borderRadius: BorderRadius.circular(99)),
          child: Text(text,
              style: const TextStyle(fontFamily: 'Barlow', fontWeight: FontWeight.w700, fontSize: 11, color: Colors.white)),
        ),
      );
}

class _UserDot extends StatelessWidget {
  const _UserDot();

  @override
  Widget build(BuildContext context) => Semantics(
        label: 'Você está aqui',
        child: Container(
          decoration: BoxDecoration(
            color: const Color(0xFF1F5FBF),
            shape: BoxShape.circle,
            border: Border.all(color: Colors.white, width: 3),
            boxShadow: const [BoxShadow(color: Color(0x66000000), blurRadius: 4, offset: Offset(0, 1))],
          ),
        ),
      );
}

class _StatusPill extends StatelessWidget {
  const _StatusPill({required this.text, this.error = false});

  final String text;
  final bool error;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: error ? AppColors.danger : AppColors.ink.withValues(alpha: 0.9),
          borderRadius: AppRadius.cardBorder,
        ),
        child: Text(text, style: const TextStyle(color: Colors.white, fontFeatures: tabular)),
      );
}

class _BestValueCard extends StatelessWidget {
  const _BestValueCard({required this.result, required this.fromUser, required this.fuelLabel, required this.onOpen});

  final AsyncValue<RankingResult> result;
  final bool fromUser;
  final String fuelLabel;
  final ValueChanged<String> onOpen;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final muted = theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant, fontFeatures: tabular);
    final best = result.value?.best;
    Widget body;
    if (best != null) {
      final savings = best.savings > 0.009
          ? 'Economiza ${Fmt.money(best.savings)} em relação ao posto mais próximo.'
          : 'Também é o posto com preço mais próximo.';
      body = Row(
        children: [
          Expanded(
            child: InkWell(
              onTap: () => onOpen(best.id),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(Fmt.stationLabel(best), maxLines: 1, overflow: TextOverflow.ellipsis, style: theme.textTheme.titleMedium),
                  Text.rich(
                    TextSpan(children: [
                      TextSpan(
                          text: Fmt.price(best.price),
                          style: TextStyle(fontWeight: FontWeight.w700, color: theme.colorScheme.onSurface)),
                      const TextSpan(text: ' · '),
                      const TextSpan(text: 'melhor custo', style: TextStyle(color: AppColors.buriti, fontWeight: FontWeight.w700)),
                      TextSpan(text: ' · ${Fmt.distance(best.distanceMeters)} ${fromUser ? 'de você' : 'do centro'}'),
                    ]),
                    style: muted,
                  ),
                  Text(savings, style: muted),
                ],
              ),
            ),
          ),
          const SizedBox(width: AppSpace.sm),
          FilledButton(onPressed: () => RouteLinks.open(RouteLinks.google(best.lat, best.lng)), child: const Text('Rota')),
        ],
      );
    } else if (result.hasError) {
      body = Text('Não foi possível calcular o melhor custo agora.', style: muted);
    } else if (result.isLoading) {
      body = Text('Calculando o melhor custo…', style: muted);
    } else {
      body = Text('Nenhum posto num raio de 5 km tem preço de $fuelLabel dos últimos 15 dias.', style: muted);
    }
    return Card(
      elevation: 3,
      shadowColor: const Color(0x291E1B18),
      child: Padding(padding: const EdgeInsets.all(AppSpace.md), child: body),
    );
  }
}

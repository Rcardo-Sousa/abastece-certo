import 'dart:math' as math;

import 'package:intl/intl.dart';

import '../../features/stations/models/fuel.dart';
import '../../features/stations/models/station.dart';

/// Formatação e regras de exibição: as mesmas da versão web
/// (web/src/services/format.ts), para os dois mostrarem o mesmo.
abstract final class Fmt {
  /// Preço com mais dias que isso aparece esmaecido (e não entra no ranking).
  static const staleAfterDays = 15;
  static const minPrice = 2.0;
  static const maxPrice = 15.0;
  static const _suspiciousDiff = 0.2;

  static String _currency(double value, int decimals) =>
      NumberFormat.currency(locale: 'pt_BR', symbol: r'R$', decimalDigits: decimals)
          .format(value)
          .replaceAll(' ', ' ');

  /// 6.49 → "R$ 6,49"; 6.499 → "R$ 6,499"; GNV leva "/m³".
  static String price(double value, [Fuel? fuel]) {
    final decimals = (value * 1000).round() % 10 == 0 ? 2 : 3;
    return '${_currency(value, decimals)}${fuel == Fuel.gnv ? '/m³' : ''}';
  }

  static String money(double value) => _currency(value, 2);

  /// 850 → "850 m"; 1234 → "1,2 km".
  static String distance(double meters) {
    if (meters < 1000) return '${meters.round()} m';
    return '${NumberFormat('#,##0.#', 'pt_BR').format(meters / 1000)} km';
  }

  static DateTime localDate(String iso) {
    final parts = iso.split('-').map(int.parse).toList();
    return DateTime(parts[0], parts[1], parts[2]);
  }

  /// "25/11"
  static String day(String iso) {
    final d = localDate(iso);
    return '${d.day.toString().padLeft(2, '0')}/${d.month.toString().padLeft(2, '0')}';
  }

  static int ageInDays(String collectedOn, [DateTime? now]) {
    final today = now ?? DateTime.now();
    final diff = DateTime(today.year, today.month, today.day).difference(localDate(collectedOn)).inDays;
    return math.max(0, diff);
  }

  static String timeAgo(DateTime moment, [DateTime? now]) {
    final minutes = math.max(0, (now ?? DateTime.now()).difference(moment).inMinutes);
    if (minutes < 60) return 'há $minutes min';
    final hours = (minutes / 60).round();
    if (hours < 24) return 'há $hours h';
    final days = (hours / 24).round();
    return 'há $days ${days == 1 ? 'dia' : 'dias'}';
  }

  /// A prova de cada preço: "ANP, coleta de 25/11" ou "motorista, há 2 h".
  static String priceAge(StationPrice price, [DateTime? now]) => price.source == PriceSource.anp
      ? 'ANP, coleta de ${day(price.collectedOn)}'
      : 'motorista, ${timeAgo(price.createdAt, now)}';

  static bool isStale(String collectedOn, [DateTime? now]) => ageInDays(collectedOn, now) > staleAfterDays;

  /// Preço recente do combustível no posto, ou null.
  static StationPrice? priceFor(Station station, Fuel fuel, [DateTime? now]) {
    for (final p in station.prices) {
      if (p.fuel == fuel && !isStale(p.collectedOn, now)) return p;
    }
    return null;
  }

  static bool hasRecentPrice(Station station, [DateTime? now]) =>
      station.prices.any((p) => !isStale(p.collectedOn, now));

  static String brandLabel(String brand) =>
      RegExp(r'^(independent|independente)$', caseSensitive: false).hasMatch(brand) ? 'Bandeira branca' : brand;

  static String stationLabel(StationSummary s) =>
      s.name ?? (s.brand != null ? brandLabel(s.brand!) : 'Posto sem nome');

  /// "R$ 0,16 abaixo da média" / "R$ 0,10 acima da média" / "na média".
  static String? compareToAverage(double value, double? average) {
    if (average == null) return null;
    final diff = ((value - average) * 100).round() / 100;
    if (diff.abs() < 0.01) return 'na média';
    return '${price(diff.abs())} ${diff < 0 ? 'abaixo' : 'acima'} da média';
  }

  /// Valor mais de 20% longe da média: provável erro de digitação.
  static bool isSuspicious(double value, double? average) =>
      average != null && (value - average).abs() / average > _suspiciousDiff;

  /// "6,49", "6.49", "R$ 6,499" → número; null se não for um preço plausível.
  static double? parsePriceInput(String text) {
    final cleaned = text.replaceAll(RegExp(r'r\$|\s', caseSensitive: false), '').replaceFirst(',', '.');
    if (!RegExp(r'^\d{1,2}(\.\d{1,3})?$').hasMatch(cleaned)) return null;
    final value = double.parse(cleaned);
    return value >= minPrice && value <= maxPrice ? value : null;
  }

  static String rating(StationRating r) {
    if (r.average == null || r.count == 0) return 'Sem avaliações ainda';
    final stars = NumberFormat('0.0', 'pt_BR').format(r.average);
    return '$stars · ${r.count} ${r.count == 1 ? 'avaliação' : 'avaliações'}';
  }

  /// Distância em metros entre dois pontos (haversine).
  static double distanceBetween(double lat1, double lng1, double lat2, double lng2) {
    const rad = math.pi / 180;
    final dLat = (lat2 - lat1) * rad;
    final dLng = (lng2 - lng1) * rad;
    final h = math.pow(math.sin(dLat / 2), 2) +
        math.cos(lat1 * rad) * math.cos(lat2 * rad) * math.pow(math.sin(dLng / 2), 2);
    return 2 * 6371000 * math.asin(math.sqrt(h));
  }
}

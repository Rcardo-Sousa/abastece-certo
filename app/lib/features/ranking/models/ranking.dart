import '../../../core/json/json_reader.dart';
import '../../stations/models/station.dart';

/// Um posto no ranking, com o custo real calculado pela API (ver api/domain/ranking/ranking-domain.service.ts).
class RankedStation extends StationSummary {
  const RankedStation({
    required super.id,
    required super.name,
    required super.brand,
    required super.address,
    required super.city,
    required super.lat,
    required super.lng,
    required this.rank,
    required this.distanceMeters,
    required this.price,
    required this.source,
    required this.collectedOn,
    required this.ageDays,
    required this.highConfidence,
    required this.tripCost,
    required this.fillCost,
    required this.totalCost,
    required this.savings,
  });

  factory RankedStation.fromJson(JsonReader json) {
    final s = StationSummary.fromJson(json);
    return RankedStation(
      id: s.id,
      name: s.name,
      brand: s.brand,
      address: s.address,
      city: s.city,
      lat: s.lat,
      lng: s.lng,
      rank: json.integer('rank'),
      distanceMeters: json.number('distanceMeters'),
      price: json.number('price'),
      source: PriceSource.fromApi(json.string('source')),
      collectedOn: json.string('collectedOn'),
      ageDays: json.integer('ageDays'),
      highConfidence: json.string('confidence') == 'alta',
      tripCost: json.number('tripCost'),
      fillCost: json.number('fillCost'),
      totalCost: json.number('totalCost'),
      savings: json.number('savings'),
    );
  }

  final int rank;
  final double distanceMeters;
  final double price;
  final PriceSource source;
  final String collectedOn;
  final int ageDays;
  final bool highConfidence;
  final double tripCost;
  final double fillCost;
  final double totalCost;

  /// Economia em relação ao posto com preço mais próximo (negativo = gasta mais).
  final double savings;
}

class RankingResult {
  const RankingResult({required this.items});

  factory RankingResult.fromJson(JsonReader json) => RankingResult(items: json.listOf('items', RankedStation.fromJson));

  final List<RankedStation> items;

  RankedStation? get best => items.isEmpty ? null : items.first;
}

import '../../../core/errors/app_exception.dart';
import '../../../core/json/json_reader.dart';
import 'fuel.dart';

enum PriceSource {
  anp,
  driver;

  static PriceSource fromApi(String value) => switch (value) {
        'anp' => PriceSource.anp,
        'driver' => PriceSource.driver,
        _ => throw const DataFormatException(),
      };
}

Fuel _fuel(JsonReader json) => Fuel.fromApi(json.string('fuel')) ?? (throw const DataFormatException());

class StationPrice {
  const StationPrice({
    required this.fuel,
    required this.value,
    required this.source,
    required this.collectedOn,
    required this.createdAt,
  });

  factory StationPrice.fromJson(JsonReader json) => StationPrice(
        fuel: _fuel(json),
        value: json.number('value'),
        source: PriceSource.fromApi(json.string('source')),
        collectedOn: json.string('collectedOn').substring(0, 10),
        createdAt: DateTime.parse(json.string('createdAt')),
      );

  final Fuel fuel;
  final double value;
  final PriceSource source;

  /// "AAAA-MM-DD"
  final String collectedOn;
  final DateTime createdAt;
}

class StationRating {
  const StationRating({required this.average, required this.count});

  factory StationRating.fromJson(JsonReader json) =>
      StationRating(average: json.numberOrNull('average'), count: json.integer('count'));

  /// Média de 1 a 5; null sem avaliações.
  final double? average;
  final int count;
}

class StationSummary {
  const StationSummary({
    required this.id,
    required this.name,
    required this.brand,
    required this.address,
    required this.city,
    required this.lat,
    required this.lng,
  });

  factory StationSummary.fromJson(JsonReader json) => StationSummary(
        id: json.string('id'),
        name: json.stringOrNull('name'),
        brand: json.stringOrNull('brand'),
        address: json.stringOrNull('address'),
        city: json.stringOrNull('city'),
        lat: json.number('lat'),
        lng: json.number('lng'),
      );

  final String id;
  final String? name;
  final String? brand;
  final String? address;
  final String? city;
  final double lat;
  final double lng;
}

class Station extends StationSummary {
  const Station({
    required super.id,
    required super.name,
    required super.brand,
    required super.address,
    required super.city,
    required super.lat,
    required super.lng,
    required this.distanceMeters,
    required this.prices,
    required this.rating,
  });

  factory Station.fromJson(JsonReader json) {
    final summary = StationSummary.fromJson(json);
    return Station(
      id: summary.id,
      name: summary.name,
      brand: summary.brand,
      address: summary.address,
      city: summary.city,
      lat: summary.lat,
      lng: summary.lng,
      distanceMeters: json.numberOrNull('distanceMeters'),
      prices: json.listOf('prices', StationPrice.fromJson),
      rating: StationRating.fromJson(json.object('rating')),
    );
  }

  final double? distanceMeters;

  /// O mais recente de cada combustível (até 30 dias).
  final List<StationPrice> prices;
  final StationRating rating;
}

class PricePoint {
  const PricePoint({required this.fuel, required this.value, required this.source, required this.collectedOn});

  factory PricePoint.fromJson(JsonReader json) => PricePoint(
        fuel: _fuel(json),
        value: json.number('value'),
        source: PriceSource.fromApi(json.string('source')),
        collectedOn: json.string('collectedOn'),
      );

  final Fuel fuel;
  final double value;
  final PriceSource source;
  final String collectedOn;
}

class PriceAverage {
  const PriceAverage({required this.fuel, required this.average, required this.stations});

  factory PriceAverage.fromJson(JsonReader json) =>
      PriceAverage(fuel: _fuel(json), average: json.number('average'), stations: json.integer('stations'));

  final Fuel fuel;
  final double average;
  final int stations;
}

/// Como o posto se compara com os postos com preço num raio.
class Comparison {
  const Comparison({
    required this.rank,
    required this.total,
    required this.radius,
    required this.average,
    required this.cheapestId,
    required this.cheapestName,
    required this.cheapestValue,
    required this.cheapestDistance,
  });

  factory Comparison.fromJson(JsonReader json) {
    final cheapest = json.object('cheapest');
    return Comparison(
      rank: json.integer('rank'),
      total: json.integer('total'),
      radius: json.number('radius'),
      average: json.number('average'),
      cheapestId: cheapest.string('id'),
      cheapestName: cheapest.stringOrNull('name'),
      cheapestValue: cheapest.number('value'),
      cheapestDistance: cheapest.number('distanceMeters'),
    );
  }

  final int rank;
  final int total;
  final double radius;
  final double average;
  final String cheapestId;
  final String? cheapestName;
  final double cheapestValue;
  final double cheapestDistance;
}

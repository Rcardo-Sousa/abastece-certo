import '../../../core/errors/app_exception.dart';
import '../../../core/json/json_reader.dart';
import '../../stations/models/fuel.dart';

Fuel _fuel(JsonReader json) => Fuel.fromApi(json.string('fuel')) ?? (throw const DataFormatException());

class FuelStats {
  const FuelStats({required this.fuel, required this.average, required this.min, required this.max, required this.stations, required this.cheapestName});

  factory FuelStats.fromJson(JsonReader json) => FuelStats(
        fuel: _fuel(json),
        average: json.number('average'),
        min: json.number('min'),
        max: json.number('max'),
        stations: json.integer('stations'),
        cheapestName: json.object('cheapest').stringOrNull('name'),
      );

  final Fuel fuel;
  final double average;
  final double min;
  final double max;
  final int stations;
  final String? cheapestName;
}

class HistoryPoint {
  const HistoryPoint({required this.week, required this.fuel, required this.average, required this.min, required this.max, required this.stations});

  factory HistoryPoint.fromJson(JsonReader json) => HistoryPoint(
        week: json.string('week'),
        fuel: _fuel(json),
        average: json.number('average'),
        min: json.number('min'),
        max: json.number('max'),
        stations: json.integer('stations'),
      );

  final String week;
  final Fuel fuel;
  final double average;
  final double min;
  final double max;
  final int stations;
}

class CityStats {
  const CityStats({required this.city, required this.stations, required this.withPrice, required this.average});

  factory CityStats.fromJson(JsonReader json) => CityStats(
        city: json.string('city'),
        stations: json.integer('stations'),
        withPrice: json.integer('withPrice'),
        average: json.numberOrNull('average'),
      );

  final String city;
  final int stations;
  final int withPrice;
  final double? average;
}

class PriceDrop {
  const PriceDrop({
    required this.id,
    required this.name,
    required this.city,
    required this.fuel,
    required this.current,
    required this.previous,
    required this.diff,
    required this.collectedOn,
    required this.previousOn,
  });

  factory PriceDrop.fromJson(JsonReader json) => PriceDrop(
        id: json.string('id'),
        name: json.stringOrNull('name'),
        city: json.stringOrNull('city'),
        fuel: _fuel(json),
        current: json.number('current'),
        previous: json.number('previous'),
        diff: json.number('diff'),
        collectedOn: json.string('collectedOn'),
        previousOn: json.string('previousOn'),
      );

  final String id;
  final String? name;
  final String? city;
  final Fuel fuel;
  final double current;
  final double previous;
  final double diff;
  final String collectedOn;
  final String previousOn;
}

class Dashboard {
  const Dashboard({
    required this.stations,
    required this.withPrice,
    required this.fresh,
    required this.fuels,
    required this.byCity,
    required this.history,
    required this.lastAnpCollection,
    required this.lastDriverReport,
    required this.anpPrices,
    required this.driverPrices,
    required this.drops,
  });

  factory Dashboard.fromJson(JsonReader json) {
    final totals = json.object('totals');
    final freshness = json.object('freshness');
    final lastDriver = freshness.stringOrNull('lastDriverReport');
    return Dashboard(
      stations: totals.integer('stations'),
      withPrice: totals.integer('withPrice'),
      fresh: totals.integer('fresh'),
      fuels: json.listOf('fuels', FuelStats.fromJson),
      byCity: json.listOf('byCity', CityStats.fromJson),
      history: json.listOf('history', HistoryPoint.fromJson),
      lastAnpCollection: freshness.stringOrNull('lastAnpCollection'),
      lastDriverReport: lastDriver == null ? null : DateTime.parse(lastDriver),
      anpPrices: freshness.integer('anpPrices'),
      driverPrices: freshness.integer('driverPrices'),
      drops: json.listOf('drops', PriceDrop.fromJson),
    );
  }

  final int stations;
  final int withPrice;
  final int fresh;
  final List<FuelStats> fuels;
  final List<CityStats> byCity;
  final List<HistoryPoint> history;
  final String? lastAnpCollection;
  final DateTime? lastDriverReport;
  final int anpPrices;
  final int driverPrices;
  final List<PriceDrop> drops;
}

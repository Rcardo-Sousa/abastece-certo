import 'package:abastece_certo/core/errors/app_exception.dart';
import 'package:abastece_certo/core/json/json_reader.dart';
import 'package:abastece_certo/features/stations/models/fuel.dart';
import 'package:abastece_certo/features/stations/models/station.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  final json = <String, dynamic>{
    'id': 'a',
    'name': 'Posto Stock',
    'brand': null,
    'address': null,
    'city': 'Cuiabá',
    'lat': -15.6,
    'lng': -56.1,
    'distanceMeters': 593,
    'prices': [
      {'fuel': 'gasolina', 'value': '6.590', 'source': 'anp', 'collectedOn': '2026-11-18', 'createdAt': '2026-11-30T23:02:32.000Z'},
    ],
    'rating': {'average': null, 'count': 0},
  };

  test('lê o posto, aceitando numeric do PostgreSQL como texto', () {
    final s = Station.fromJson(JsonReader.of(json));
    expect(s.name, 'Posto Stock');
    expect(s.prices.single.fuel, Fuel.gasolina);
    expect(s.prices.single.value, 6.59);
    expect(s.rating.average, isNull);
  });

  test('campo com tipo errado vira DataFormatException', () {
    final broken = {...json, 'lat': true};
    expect(() => Station.fromJson(JsonReader.of(broken)), throwsA(isA<DataFormatException>()));
  });

  test('combustível desconhecido vira DataFormatException', () {
    final broken = {
      ...json,
      'prices': [
        {'fuel': 'querosene', 'value': 6, 'source': 'anp', 'collectedOn': '2026-11-18', 'createdAt': '2026-11-30T00:00:00Z'}
      ],
    };
    expect(() => Station.fromJson(JsonReader.of(broken)), throwsA(isA<DataFormatException>()));
  });
}

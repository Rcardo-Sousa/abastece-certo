import 'package:abastece_certo/core/format/formatters.dart';
import 'package:abastece_certo/features/stations/models/fuel.dart';
import 'package:abastece_certo/features/stations/models/station.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  final now = DateTime(2026, 11, 30, 12);

  test('preço em reais com 2 ou 3 casas e /m³ no GNV', () {
    expect(Fmt.price(6.49), 'R\$ 6,49');
    expect(Fmt.price(6.499), 'R\$ 6,499');
    expect(Fmt.price(3.99, Fuel.gnv), 'R\$ 3,99/m³');
    expect(Fmt.money(66.3), 'R\$ 66,30');
  });

  test('distância em metros ou quilômetros', () {
    expect(Fmt.distance(850), '850 m');
    expect(Fmt.distance(1234), '1,2 km');
  });

  test('a prova de cada preço diz a origem e a idade', () {
    final anp = StationPrice(fuel: Fuel.gasolina, value: 6.49, source: PriceSource.anp, collectedOn: '2026-11-25', createdAt: now);
    final driver = StationPrice(
        fuel: Fuel.gasolina, value: 6.49, source: PriceSource.driver, collectedOn: '2026-11-30', createdAt: DateTime(2026, 11, 30, 10));
    expect(Fmt.priceAge(anp, now), 'ANP, coleta de 25/11');
    expect(Fmt.priceAge(driver, now), 'motorista, há 2 h');
  });

  test('preço com mais de 15 dias é antigo', () {
    expect(Fmt.isStale('2026-11-15', now), isFalse);
    expect(Fmt.isStale('2026-11-14', now), isTrue);
  });

  test('comparação com a média e valor suspeito', () {
    expect(Fmt.compareToAverage(6.74, 6.9), 'R\$ 0,16 abaixo da média');
    expect(Fmt.compareToAverage(6.9, 6.9), 'na média');
    expect(Fmt.isSuspicious(9.49, 6.9), isTrue);
    expect(Fmt.isSuspicious(6.99, 6.9), isFalse);
  });

  test('entrada de preço aceita vírgula, ponto e R\$', () {
    expect(Fmt.parsePriceInput('6,49'), 6.49);
    expect(Fmt.parsePriceInput('R\$ 4,599'), 4.599);
    expect(Fmt.parsePriceInput('64,9'), isNull);
    expect(Fmt.parsePriceInput('abc'), isNull);
  });

  test('distância entre pontos: ~111 km por grau de latitude', () {
    expect((Fmt.distanceBetween(0, 0, 1, 0) / 1000).round(), 111);
  });
}

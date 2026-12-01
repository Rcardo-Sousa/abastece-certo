import 'package:abastece_certo/app/app.dart';
import 'package:abastece_certo/core/storage/preferences_store.dart';
import 'package:abastece_certo/features/dashboard/repositories/dashboard_repository.dart';
import 'package:abastece_certo/features/ranking/models/ranking.dart';
import 'package:abastece_certo/features/ranking/repositories/ranking_repository.dart';
import 'package:abastece_certo/features/stations/repositories/stations_repository.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../test/support/fakes.dart';

/// Fluxo principal com dados falsos (sem depender da API no ar):
/// mapa → ranking → favoritos → painel, com a navegação inferior.
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('navega pelas quatro áreas e mostra os dados de cada uma', (tester) async {
    SharedPreferences.setMockInitialValues({});
    final prefs = await SharedPreferences.getInstance();
    final stations = FakeStationsRepository(stations: [station('a', name: 'Posto Barato', gasolina: 6.49), station('b')]);
    final ranking = FakeRankingRepository(RankingResult(items: [ranked('a', 1, total: 64.9, savings: 2.1)]));

    await tester.pumpWidget(ProviderScope(
      overrides: [
        preferencesStoreProvider.overrideWithValue(PreferencesStore(prefs)),
        stationsRepositoryProvider.overrideWithValue(stations),
        rankingRepositoryProvider.overrideWithValue(ranking),
        dashboardRepositoryProvider.overrideWithValue(FakeDashboardRepository()),
      ],
      child: const AbasteceCertoApp(),
    ));
    await tester.pump(const Duration(seconds: 2));

    // Mapa: contagem de postos e o melhor custo.
    expect(find.text('2 postos · 1 com preço'), findsOneWidget);
    expect(find.text('Posto a'), findsOneWidget);

    // Ranking: custo real e economia.
    await tester.tap(find.text('Ranking').last);
    await tester.pumpAndSettle();
    expect(find.text('Onde vale a pena abastecer'), findsOneWidget);
    expect(find.textContaining('economiza'), findsOneWidget);

    // Favoritos: estado vazio que ensina a salvar.
    await tester.tap(find.text('Favoritos').last);
    await tester.pumpAndSettle();
    expect(find.text('Nenhum posto salvo ainda'), findsOneWidget);

    // Painel: resumo com os totais.
    await tester.tap(find.text('Painel').last);
    await tester.pumpAndSettle();
    expect(find.textContaining('237 postos no mapa'), findsOneWidget);

    // Volta ao mapa: o estado da aba foi preservado.
    await tester.tap(find.byIcon(Icons.map_outlined));
    await tester.pump(const Duration(seconds: 1));
    expect(find.text('2 postos · 1 com preço'), findsOneWidget);
  });
}

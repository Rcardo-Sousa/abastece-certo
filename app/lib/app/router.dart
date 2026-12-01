import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../features/dashboard/views/dashboard_screen.dart';
import '../features/favorites/views/favorites_screen.dart';
import '../features/ranking/views/ranking_screen.dart';
import '../features/stations/views/map_screen.dart';

/// Quatro áreas, cada uma com seu estado preservado ao trocar de aba.
final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    initialLocation: '/mapa',
    routes: [
      StatefulShellRoute.indexedStack(
        builder: (context, state, shell) => AppShell(shell: shell),
        branches: [
          StatefulShellBranch(routes: [GoRoute(path: '/mapa', builder: (_, _) => const MapScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/ranking', builder: (_, _) => const RankingScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/favoritos', builder: (_, _) => const FavoritesScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/painel', builder: (_, _) => const DashboardScreen())]),
        ],
      ),
    ],
  );
});

/// Navegação Material: barra inferior em telas compactas, trilho lateral em telas largas.
class AppShell extends StatelessWidget {
  const AppShell({super.key, required this.shell});

  final StatefulNavigationShell shell;

  static const _destinations = [
    (icon: Icons.map_outlined, selected: Icons.map, label: 'Mapa'),
    (icon: Icons.emoji_events_outlined, selected: Icons.emoji_events, label: 'Ranking'),
    (icon: Icons.star_outline, selected: Icons.star, label: 'Favoritos'),
    (icon: Icons.insert_chart_outlined, selected: Icons.insert_chart, label: 'Painel'),
  ];

  void _go(int index) => shell.goBranch(index, initialLocation: index == shell.currentIndex);

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= 840;
    if (wide) {
      return Scaffold(
        body: Row(
          children: [
            NavigationRail(
              selectedIndex: shell.currentIndex,
              onDestinationSelected: _go,
              labelType: NavigationRailLabelType.all,
              destinations: [
                for (final d in _destinations)
                  NavigationRailDestination(icon: Icon(d.icon), selectedIcon: Icon(d.selected), label: Text(d.label)),
              ],
            ),
            const VerticalDivider(width: 1),
            Expanded(child: shell),
          ],
        ),
      );
    }
    return Scaffold(
      body: shell,
      bottomNavigationBar: NavigationBar(
        selectedIndex: shell.currentIndex,
        onDestinationSelected: _go,
        destinations: [
          for (final d in _destinations) NavigationDestination(icon: Icon(d.icon), selectedIcon: Icon(d.selected), label: d.label),
        ],
      ),
    );
  }
}

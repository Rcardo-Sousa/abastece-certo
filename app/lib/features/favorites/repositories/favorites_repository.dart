import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/storage/preferences_store.dart';

/// Favoritos salvos no aparelho (sem login). Até 50 postos, o mais recente primeiro.
class FavoritesRepository {
  FavoritesRepository(this._store);

  static const _key = 'ac:favorites';
  static const max = 50;

  final PreferencesStore _store;

  List<String> load() => _store.readList(_key).take(max).toList();

  Future<void> save(List<String> ids) => _store.writeList(_key, ids.take(max).toList());
}

final favoritesRepositoryProvider =
    Provider<FavoritesRepository>((ref) => FavoritesRepository(ref.watch(preferencesStoreProvider)));

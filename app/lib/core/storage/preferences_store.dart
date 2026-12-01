import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Armazenamento no aparelho (favoritos, veículo, combustível). Sem login, é
/// assim que as escolhas do motorista sobrevivem entre aberturas do app.
class PreferencesStore {
  PreferencesStore(this._prefs);

  final SharedPreferences _prefs;

  String? readString(String key) => _prefs.getString(key);
  Future<void> writeString(String key, String value) => _prefs.setString(key, value);

  List<String> readList(String key) => _prefs.getStringList(key) ?? const [];
  Future<void> writeList(String key, List<String> value) => _prefs.setStringList(key, value);

  Map<String, dynamic>? readJson(String key) {
    final raw = _prefs.getString(key);
    if (raw == null) return null;
    try {
      final value = jsonDecode(raw);
      return value is Map<String, dynamic> ? value : null;
    } on FormatException {
      return null;
    }
  }

  Future<void> writeJson(String key, Map<String, Object?> value) =>
      _prefs.setString(key, jsonEncode(value));
}

/// Preenchido em `main()` com a instância real (ver `ProviderScope.overrides`).
final preferencesStoreProvider = Provider<PreferencesStore>(
  (ref) => throw UnimplementedError('preferencesStoreProvider precisa de override em main().'),
);

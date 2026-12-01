import '../errors/app_exception.dart';

/// Leitura segura de JSON: cada campo é conferido pelo tipo. Um campo faltando
/// ou com tipo errado vira [DataFormatException], nunca um erro solto na tela.
extension type const JsonReader(Map<String, dynamic> json) {
  static JsonReader of(Object? value) {
    if (value is Map<String, dynamic>) return JsonReader(value);
    throw const DataFormatException();
  }

  static List<T> list<T>(Object? value, T Function(JsonReader item) parse) {
    if (value is! List) throw const DataFormatException();
    return value.map((item) => parse(JsonReader.of(item))).toList(growable: false);
  }

  String string(String key) {
    final value = json[key];
    if (value is String) return value;
    throw const DataFormatException();
  }

  String? stringOrNull(String key) {
    final value = json[key];
    if (value == null) return null;
    if (value is String) return value;
    throw const DataFormatException();
  }

  /// Aceita número ou texto numérico (o PostgreSQL manda `numeric` como texto).
  double number(String key) {
    final value = numberOrNull(key);
    if (value == null) throw const DataFormatException();
    return value;
  }

  double? numberOrNull(String key) {
    final value = json[key];
    if (value == null) return null;
    if (value is num) return value.toDouble();
    if (value is String) {
      final parsed = double.tryParse(value);
      if (parsed != null) return parsed;
    }
    throw const DataFormatException();
  }

  int integer(String key) => number(key).round();

  JsonReader object(String key) => JsonReader.of(json[key]);

  JsonReader? objectOrNull(String key) =>
      json[key] == null ? null : JsonReader.of(json[key]);

  List<T> listOf<T>(String key, T Function(JsonReader item) parse) =>
      JsonReader.list(json[key], parse);
}

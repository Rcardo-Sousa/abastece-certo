/// Endereço da API. O padrão `10.0.2.2` é o computador visto de dentro do
/// emulador Android. Num celular de verdade, gere o APK apontando para o IP do
/// computador na rede local:
///
///   flutter build apk --dart-define=API_URL=http://192.168.0.10:3000/api
abstract final class Env {
  static const apiUrl = String.fromEnvironment(
    'API_URL',
    defaultValue: 'http://10.0.2.2:3000/api',
  );

  /// Identificação do app nos servidores de mapa do OpenStreetMap (exigido pela política de uso).
  static const userAgentPackage = 'br.ufmt.abastececerto.app';
}

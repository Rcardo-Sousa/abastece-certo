/// Erro padronizado do app: toda falha de rede, servidor ou dado chega às telas
/// como um destes tipos, com uma mensagem pronta para o motorista.
sealed class AppException implements Exception {
  const AppException(this.message);

  /// Texto para mostrar na tela, em português.
  final String message;

  @override
  String toString() => message;
}

/// Sem internet ou servidor fora do ar.
final class NetworkException extends AppException {
  const NetworkException()
      : super('Sem conexão com o servidor. Confira a internet e tente de novo.');
}

/// O servidor respondeu com erro (4xx/5xx).
final class ServerException extends AppException {
  const ServerException(super.message, {required this.statusCode});

  final int statusCode;

  bool get isNotFound => statusCode == 404;
  bool get isRateLimited => statusCode == 429;
}

/// A resposta veio num formato inesperado.
final class DataFormatException extends AppException {
  const DataFormatException()
      : super('Os dados recebidos vieram num formato inesperado.');
}

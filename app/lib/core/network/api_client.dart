import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/env.dart';
import '../errors/app_exception.dart';

/// Cliente HTTP único do app (Dio). Centraliza endereço, tempo limite e a
/// tradução de qualquer falha para [AppException].
class ApiClient {
  ApiClient(this._dio);

  final Dio _dio;

  Future<Object?> get(String path, {Map<String, Object?>? query}) =>
      _send(() => _dio.get<Object?>(path, queryParameters: _clean(query)));

  Future<Object?> post(String path, Object body) =>
      _send(() => _dio.post<Object?>(path, data: body));

  Future<Object?> _send(Future<Response<Object?>> Function() request) async {
    try {
      final response = await request();
      return response.data;
    } on DioException catch (error) {
      throw _translate(error);
    }
  }

  static Map<String, Object?>? _clean(Map<String, Object?>? query) =>
      query == null ? null : {for (final e in query.entries) if (e.value != null) e.key: e.value};

  static AppException _translate(DioException error) {
    final response = error.response;
    if (response == null) return const NetworkException();
    final data = response.data;
    final message = data is Map && data['message'] is String
        ? data['message'] as String
        : 'O servidor respondeu com erro ${response.statusCode}.';
    return ServerException(message, statusCode: response.statusCode ?? 0);
  }
}

final dioProvider = Provider<Dio>((ref) {
  return Dio(
    BaseOptions(
      baseUrl: Env.apiUrl,
      connectTimeout: const Duration(seconds: 8),
      receiveTimeout: const Duration(seconds: 15),
      headers: {'Accept': 'application/json'},
    ),
  );
});

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient(ref.watch(dioProvider)));

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';
import 'package:latlong2/latlong.dart';

/// Resultado de pedir a localização: a posição ou o motivo de não ter.
sealed class LocationResult {
  const LocationResult();
}

final class LocationFound extends LocationResult {
  const LocationFound(this.position, this.accuracyMeters);
  final LatLng position;
  final double accuracyMeters;
}

final class LocationUnavailable extends LocationResult {
  const LocationUnavailable(this.message);
  final String message;
}

/// Acesso ao GPS (geolocator), com as permissões tratadas num lugar só.
class LocationService {
  Future<LocationResult> current() async {
    if (!await Geolocator.isLocationServiceEnabled()) {
      return const LocationUnavailable('Ative a localização do celular para ver os postos perto de você.');
    }
    var permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }
    if (permission == LocationPermission.denied) {
      return const LocationUnavailable('Sem permissão de localização. Mostrando o centro de Cuiabá.');
    }
    if (permission == LocationPermission.deniedForever) {
      return const LocationUnavailable('Localização bloqueada. Libere nas configurações do app.');
    }
    try {
      final position = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.high,
          timeLimit: Duration(seconds: 15),
        ),
      );
      return LocationFound(LatLng(position.latitude, position.longitude), position.accuracy);
    } on Exception {
      return const LocationUnavailable('Não foi possível obter sua localização agora.');
    }
  }
}

final locationServiceProvider = Provider<LocationService>((ref) => LocationService());

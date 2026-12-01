import 'package:url_launcher/url_launcher.dart';

/// Abre a rota no Google Maps ou no Waze (apps instalados no celular).
abstract final class RouteLinks {
  static Uri google(double lat, double lng) =>
      Uri.parse('https://www.google.com/maps/dir/?api=1&destination=$lat,$lng&travelmode=driving');

  static Uri waze(double lat, double lng) => Uri.parse('https://waze.com/ul?ll=$lat,$lng&navigate=yes');

  static Future<bool> open(Uri uri) => launchUrl(uri, mode: LaunchMode.externalApplication);
}

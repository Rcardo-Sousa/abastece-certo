import 'package:flutter/material.dart';

/// Terra vermelha: mesmas cores da web (web/src/assets/main.css).
abstract final class AppColors {
  static const laterite = Color(0xFFA3361E);
  static const lateriteDeep = Color(0xFF7E2614);
  static const lateriteSoft = Color(0xFFF6E1D9);
  static const gold = Color(0xFFE8A92A);
  static const goldSoft = Color(0xFFFBEDC9);
  static const buriti = Color(0xFF2E6B45);
  static const buritiSoft = Color(0xFFDFECE2);
  static const stone = Color(0xFF8A8580);
  static const stoneSoft = Color(0xFFE1E6E9);
  static const ink = Color(0xFF1E1B18);
  static const inkMuted = Color(0xFF5B554F);
  static const ground = Color(0xFFEDF2F5);
  static const surface = Color(0xFFFFFFFF);
  static const line = Color(0xFFD3DBE0);
  static const danger = Color(0xFF9F1D3A);
}

abstract final class AppRadius {
  /// O canto de cartões, botões e chips (10 px).
  static const card = 10.0;
  static final cardBorder = BorderRadius.circular(card);
}

abstract final class AppSpace {
  static const xs = 4.0;
  static const sm = 8.0;
  static const md = 12.0;
  static const lg = 16.0;
  static const xl = 24.0;
}

/// Números tabulares: preços e distâncias alinham em coluna.
const tabular = [FontFeature.tabularFigures()];

import 'package:flutter/material.dart';

import 'tokens.dart';

/// Tema Material 3 com a marca: a estrutura é Material, a identidade vem das
/// cores, da fonte Barlow e do canto de 10 px.
ThemeData buildTheme(Brightness brightness) {
  final dark = brightness == Brightness.dark;
  final scheme = ColorScheme.fromSeed(
    seedColor: AppColors.laterite,
    brightness: brightness,
    primary: dark ? const Color(0xFFF09A7E) : AppColors.laterite,
    onPrimary: dark ? AppColors.ink : Colors.white,
    secondary: dark ? const Color(0xFF8CC9A0) : AppColors.buriti,
    onSecondary: dark ? AppColors.ink : Colors.white,
    tertiary: AppColors.gold,
    onTertiary: AppColors.ink,
    error: dark ? const Color(0xFFF2A0B3) : AppColors.danger,
    surface: dark ? const Color(0xFF171513) : AppColors.ground,
    onSurface: dark ? const Color(0xFFEDE8E3) : AppColors.ink,
    onSurfaceVariant: dark ? const Color(0xFFB9B2AA) : AppColors.inkMuted,
    surfaceContainerLowest: dark ? const Color(0xFF110F0E) : AppColors.surface,
    surfaceContainerLow: dark ? const Color(0xFF1F1C1A) : AppColors.surface,
    outline: dark ? const Color(0xFF5A544E) : AppColors.line,
    outlineVariant: dark ? const Color(0xFF3A3632) : AppColors.line,
  );
  final shape = RoundedRectangleBorder(borderRadius: AppRadius.cardBorder);
  final base = ThemeData(useMaterial3: true, colorScheme: scheme, fontFamily: 'Barlow');

  return base.copyWith(
    scaffoldBackgroundColor: scheme.surface,
    textTheme: base.textTheme.apply(bodyColor: scheme.onSurface, displayColor: scheme.onSurface).copyWith(
          headlineSmall: base.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700),
          titleLarge: base.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700),
          titleMedium: base.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700),
          labelLarge: base.textTheme.labelLarge?.copyWith(fontWeight: FontWeight.w700),
        ),
    appBarTheme: AppBarTheme(
      backgroundColor: dark ? const Color(0xFF3A1A12) : AppColors.laterite,
      foregroundColor: Colors.white,
      elevation: 0,
      titleTextStyle: const TextStyle(fontFamily: 'Barlow', fontSize: 20, fontWeight: FontWeight.w700, color: Colors.white),
    ),
    cardTheme: CardThemeData(
      color: scheme.surfaceContainerLowest,
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(borderRadius: AppRadius.cardBorder, side: BorderSide(color: scheme.outline)),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(minimumSize: const Size(48, 48), shape: shape),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        minimumSize: const Size(48, 48),
        shape: shape,
        side: BorderSide(color: scheme.onSurface, width: 1.5),
        foregroundColor: scheme.onSurface,
      ),
    ),
    textButtonTheme: TextButtonThemeData(style: TextButton.styleFrom(minimumSize: const Size(48, 48), shape: shape)),
    chipTheme: base.chipTheme.copyWith(
      shape: shape,
      side: BorderSide(color: scheme.outline, width: 1.5),
      labelStyle: const TextStyle(fontFamily: 'Barlow', fontWeight: FontWeight.w700),
      selectedColor: scheme.onSurface,
      secondarySelectedColor: scheme.onSurface,
      checkmarkColor: scheme.surface,
    ),
    segmentedButtonTheme: SegmentedButtonThemeData(
      style: SegmentedButton.styleFrom(
        shape: shape,
        selectedBackgroundColor: scheme.onSurface,
        selectedForegroundColor: scheme.surface,
        foregroundColor: scheme.onSurface,
        textStyle: const TextStyle(fontFamily: 'Barlow', fontWeight: FontWeight.w700),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: scheme.surfaceContainerLowest,
      border: OutlineInputBorder(borderRadius: AppRadius.cardBorder, borderSide: BorderSide(color: scheme.outline, width: 1.5)),
      enabledBorder:
          OutlineInputBorder(borderRadius: AppRadius.cardBorder, borderSide: BorderSide(color: scheme.outline, width: 1.5)),
      focusedBorder:
          OutlineInputBorder(borderRadius: AppRadius.cardBorder, borderSide: BorderSide(color: scheme.primary, width: 2)),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: scheme.surfaceContainerLowest,
      indicatorColor: dark ? const Color(0xFF4A2A20) : AppColors.lateriteSoft,
      labelTextStyle: const WidgetStatePropertyAll(TextStyle(fontFamily: 'Barlow', fontWeight: FontWeight.w700, fontSize: 12)),
    ),
    navigationRailTheme: NavigationRailThemeData(
      backgroundColor: scheme.surfaceContainerLowest,
      indicatorColor: dark ? const Color(0xFF4A2A20) : AppColors.lateriteSoft,
    ),
    bottomSheetTheme: BottomSheetThemeData(
      backgroundColor: scheme.surface,
      showDragHandle: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(AppRadius.card * 1.6))),
    ),
    snackBarTheme: const SnackBarThemeData(behavior: SnackBarBehavior.floating),
  );
}

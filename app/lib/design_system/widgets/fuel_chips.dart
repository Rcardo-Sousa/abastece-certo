import 'package:flutter/material.dart';

import '../../features/stations/models/fuel.dart';

/// Escolha do combustível: chips com rolagem lateral, alvo de toque ≥ 48 dp.
class FuelChips extends StatelessWidget {
  const FuelChips({super.key, required this.selected, required this.onChanged, this.leading = const []});

  final Fuel selected;
  final ValueChanged<Fuel> onChanged;

  /// Chips extras antes dos combustíveis (ex.: filtros de preço).
  final List<Widget> leading;

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.symmetric(horizontal: 12),
      child: Row(
        children: [
          for (final fuel in Fuel.values)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: ChoiceChip(
                label: Text(fuel.shortLabel),
                selected: fuel == selected,
                showCheckmark: false,
                labelStyle: TextStyle(
                  fontWeight: FontWeight.w700,
                  color: fuel == selected ? Theme.of(context).colorScheme.surface : Theme.of(context).colorScheme.onSurface,
                ),
                onSelected: (_) => onChanged(fuel),
              ),
            ),
          ...leading,
        ],
      ),
    );
  }
}

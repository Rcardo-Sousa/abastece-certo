import 'package:flutter/material.dart';

import '../../../../design_system/tokens.dart';

/// Preço no marcador do mapa: pílula em capim dourado; a de melhor custo em buriti;
/// posto sem preço é um ponto cinza.
class PricePill extends StatelessWidget {
  const PricePill({super.key, required this.price, this.best = false, this.selected = false});

  final double? price;
  final bool best;
  final bool selected;

  @override
  Widget build(BuildContext context) {
    if (price == null) {
      return Center(
        child: Container(
          width: 14,
          height: 14,
          decoration: BoxDecoration(
            color: AppColors.stoneSoft,
            shape: BoxShape.circle,
            border: Border.all(color: selected ? AppColors.laterite : AppColors.stone, width: 2),
          ),
        ),
      );
    }
    final decimals = (price! * 1000).round() % 10 == 0 ? 2 : 3;
    return Center(
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
        decoration: BoxDecoration(
          color: best ? AppColors.buriti : AppColors.gold,
          borderRadius: BorderRadius.circular(99),
          border: Border.all(color: selected ? AppColors.laterite : AppColors.ink, width: selected ? 3 : 2),
          boxShadow: const [BoxShadow(color: Color(0x401E1B18), blurRadius: 4, offset: Offset(0, 2))],
        ),
        child: Text(
          price!.toStringAsFixed(decimals).replaceAll('.', ','),
          style: TextStyle(
            fontFamily: 'Barlow',
            fontWeight: FontWeight.w700,
            fontSize: 13,
            fontFeatures: tabular,
            color: best ? Colors.white : AppColors.ink,
          ),
        ),
      ),
    );
  }
}

/// Grupo de postos: o menor preço e, num selo, quantos postos tem.
class ClusterPill extends StatelessWidget {
  const ClusterPill({super.key, required this.count, required this.minPrice});

  final int count;
  final double? minPrice;

  @override
  Widget build(BuildContext context) {
    final priced = minPrice != null;
    return Center(
      child: Container(
        padding: EdgeInsets.fromLTRB(2, 2, priced ? 8 : 2, 2),
        decoration: BoxDecoration(
          color: priced ? AppColors.gold : AppColors.stoneSoft,
          borderRadius: BorderRadius.circular(99),
          border: Border.all(color: priced ? AppColors.ink : AppColors.stone, width: 2),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              constraints: const BoxConstraints(minWidth: 20),
              height: 20,
              padding: const EdgeInsets.symmetric(horizontal: 4),
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: priced ? AppColors.laterite : AppColors.stone,
                borderRadius: BorderRadius.circular(99),
              ),
              child: Text('$count',
                  style: const TextStyle(fontFamily: 'Barlow', fontWeight: FontWeight.w700, fontSize: 11, color: Colors.white)),
            ),
            if (priced) ...[
              const SizedBox(width: 5),
              Text(
                minPrice!.toStringAsFixed(2).replaceAll('.', ','),
                style: const TextStyle(
                    fontFamily: 'Barlow', fontWeight: FontWeight.w700, fontSize: 13, fontFeatures: tabular, color: AppColors.ink),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

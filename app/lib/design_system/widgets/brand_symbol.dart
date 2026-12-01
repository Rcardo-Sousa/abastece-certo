import 'package:flutter/material.dart';

import '../tokens.dart';

/// A gota em terra vermelha com curvas de nível e o ponto dourado do melhor
/// preço (mesmo desenho de brand/symbol.svg, em 64×64).
class BrandSymbol extends StatelessWidget {
  const BrandSymbol({super.key, this.size = 32});

  final double size;

  @override
  Widget build(BuildContext context) =>
      CustomPaint(size: Size.square(size), painter: const _SymbolPainter(), isComplex: false);
}

class _SymbolPainter extends CustomPainter {
  const _SymbolPainter();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 64);
    final drop = Path()
      ..moveTo(32, 3.5)
      ..cubicTo(32, 3.5, 11, 16.3, 11, 41.5)
      ..arcToPoint(const Offset(53, 41.5), radius: const Radius.circular(21), clockwise: false)
      ..cubicTo(53, 16.3, 32, 3.5, 32, 3.5)
      ..close();
    canvas.drawPath(drop, Paint()..color = AppColors.laterite);
    final rings = Paint()
      ..color = const Color(0xEBF3F4F1)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.4;
    canvas.drawOval(Rect.fromCenter(center: const Offset(30.5, 44), width: 28, height: 20), rings);
    canvas.drawOval(Rect.fromCenter(center: const Offset(31, 45), width: 17, height: 12), rings);
    canvas.drawCircle(const Offset(31.5, 45.6), 3.4, Paint()..color = AppColors.gold);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Símbolo + "Abastece Certo". Na barra em laterita a gota ganha um selo claro.
class BrandLogo extends StatelessWidget {
  const BrandLogo({super.key, this.onDark = true});

  final bool onDark;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (onDark)
          Container(
            padding: const EdgeInsets.all(3),
            decoration: const BoxDecoration(color: AppColors.ground, shape: BoxShape.circle),
            child: const BrandSymbol(size: 24),
          )
        else
          const BrandSymbol(size: 28),
        const SizedBox(width: 8),
        Text.rich(
          TextSpan(
            text: 'Abastece ',
            children: [
              TextSpan(text: 'Certo', style: TextStyle(color: onDark ? AppColors.gold : AppColors.laterite)),
            ],
          ),
          style: TextStyle(
            fontFamily: 'Barlow',
            fontWeight: FontWeight.w700,
            fontSize: 20,
            color: onDark ? Colors.white : AppColors.ink,
          ),
        ),
      ],
    );
  }
}

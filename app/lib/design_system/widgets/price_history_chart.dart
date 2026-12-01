import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';

import '../../core/format/formatters.dart';
import '../tokens.dart';

class ChartPoint {
  const ChartPoint({required this.date, required this.value, this.low, this.high, this.count});

  /// "AAAA-MM-DD"
  final String date;
  final double value;
  final double? low;
  final double? high;

  /// Quantos postos entraram no ponto.
  final int? count;
}

/// Preço no tempo (uma série): linha em laterita e, quando houver, faixa do menor
/// ao maior preço num véu de 10%. Toque mostra o valor e a data.
class PriceHistoryChart extends StatelessWidget {
  const PriceHistoryChart({super.key, required this.points, this.height = 180});

  final List<ChartPoint> points;
  final double height;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    if (points.length < 2) {
      return Container(
        height: 80,
        alignment: Alignment.center,
        decoration: BoxDecoration(color: AppColors.stoneSoft, borderRadius: AppRadius.cardBorder),
        child: Text('Ainda não há preços suficientes para desenhar a evolução.',
            textAlign: TextAlign.center, style: theme.textTheme.bodySmall),
      );
    }
    final hasBand = points.any((p) => p.low != null && p.high != null && p.high! > p.low!);
    FlSpot spot(int i, double v) => FlSpot(i.toDouble(), v);
    final lows = points.map((p) => p.low ?? p.value);
    final highs = points.map((p) => p.high ?? p.value);
    final step = highs.reduce((a, b) => a > b ? a : b) - lows.reduce((a, b) => a < b ? a : b) > 1.2 ? 0.5 : 0.1;
    final minY = (lows.reduce((a, b) => a < b ? a : b) / step).floor() * step;
    final maxY = (highs.reduce((a, b) => a > b ? a : b) / step).ceil() * step;
    final labelEvery = (points.length / 4).ceil().clamp(1, 1000);
    // No máximo ~5 rótulos no eixo Y, em múltiplos do passo.
    final yInterval = step * (((maxY - minY) / step) / 4).ceil().clamp(1, 1000);

    LineChartBarData band(Iterable<double> values) => LineChartBarData(
          spots: [for (final (i, v) in values.indexed) spot(i, v)],
          color: Colors.transparent,
          barWidth: 0,
          dotData: const FlDotData(show: false),
        );

    return SizedBox(
      height: height,
      child: LineChart(
        LineChartData(
          minY: minY,
          maxY: maxY == minY ? minY + step : maxY,
          gridData: FlGridData(
            drawVerticalLine: false,
            horizontalInterval: yInterval,
            getDrawingHorizontalLine: (_) => const FlLine(color: AppColors.stoneSoft, strokeWidth: 1),
          ),
          borderData: FlBorderData(show: false),
          titlesData: FlTitlesData(
            topTitles: const AxisTitles(),
            rightTitles: const AxisTitles(),
            leftTitles: AxisTitles(
              sideTitles: SideTitles(
                showTitles: true,
                reservedSize: 40,
                interval: yInterval,
                getTitlesWidget: (v, meta) => Text(v.toStringAsFixed(2).replaceAll('.', ','),
                    style: theme.textTheme.labelSmall?.copyWith(fontFeatures: tabular)),
              ),
            ),
            bottomTitles: AxisTitles(
              sideTitles: SideTitles(
                showTitles: true,
                interval: 1,
                reservedSize: 22,
                getTitlesWidget: (v, meta) {
                  final i = v.toInt();
                  if (i < 0 || i >= points.length || (i % labelEvery != 0 && i != points.length - 1)) {
                    return const SizedBox.shrink();
                  }
                  return Text(Fmt.day(points[i].date), style: theme.textTheme.labelSmall?.copyWith(fontFeatures: tabular));
                },
              ),
            ),
          ),
          lineBarsData: [
            LineChartBarData(
              spots: [for (final (i, p) in points.indexed) spot(i, p.value)],
              color: AppColors.laterite,
              barWidth: 2,
              dotData: FlDotData(
                checkToShowDot: (s, _) => s.x == points.length - 1 || (points[s.x.toInt()].count ?? 99) < 5,
                getDotPainter: (s, _, _, _) => FlDotCirclePainter(
                  radius: 4,
                  color: (points[s.x.toInt()].count ?? 99) < 5 ? Colors.white : AppColors.laterite,
                  strokeWidth: 2,
                  strokeColor: (points[s.x.toInt()].count ?? 99) < 5 ? AppColors.laterite : Colors.white,
                ),
              ),
            ),
            if (hasBand) band(lows),
            if (hasBand) band(highs),
          ],
          betweenBarsData: hasBand
              ? [BetweenBarsData(fromIndex: 1, toIndex: 2, color: AppColors.laterite.withValues(alpha: 0.1))]
              : const [],
          lineTouchData: LineTouchData(
            touchTooltipData: LineTouchTooltipData(
              getTooltipColor: (_) => theme.colorScheme.surfaceContainerLowest,
              tooltipBorder: const BorderSide(color: AppColors.line),
              getTooltipItems: (spots) => [
                for (final s in spots)
                  s.barIndex == 0
                      ? LineTooltipItem(
                          '${Fmt.price(s.y)}\n${Fmt.day(points[s.x.toInt()].date)}'
                          '${points[s.x.toInt()].count != null ? ' · ${points[s.x.toInt()].count} postos' : ''}',
                          theme.textTheme.bodySmall!.copyWith(fontWeight: FontWeight.w700, fontFeatures: tabular),
                        )
                      : null,
              ],
            ),
          ),
        ),
      ),
    );
  }
}

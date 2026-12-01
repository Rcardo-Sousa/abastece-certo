enum VehicleKind { moto, carro }

/// Veículo do motorista: entra no custo real (consumo e quanto abastece).
class Vehicle {
  const Vehicle({required this.kind, required this.kmPerLiter, required this.liters});

  /// Pontos de partida editáveis: moto 150 cc e carro popular flex (os mesmos da web).
  static const moto = Vehicle(kind: VehicleKind.moto, kmPerLiter: 35, liters: 10);
  static const carro = Vehicle(kind: VehicleKind.carro, kmPerLiter: 11, liters: 35);

  final VehicleKind kind;
  final double kmPerLiter;
  final double liters;

  Vehicle copyWith({VehicleKind? kind, double? kmPerLiter, double? liters}) => Vehicle(
        kind: kind ?? this.kind,
        kmPerLiter: kmPerLiter ?? this.kmPerLiter,
        liters: liters ?? this.liters,
      );

  Map<String, Object?> toJson() => {'kind': kind.name, 'kmPerLiter': kmPerLiter, 'liters': liters};

  /// Valor salvo corrompido ou fora da faixa volta ao padrão.
  static Vehicle fromJson(Map<String, dynamic>? json) {
    if (json == null) return moto;
    final kind = VehicleKind.values.where((k) => k.name == json['kind']).firstOrNull;
    final km = json['kmPerLiter'];
    final liters = json['liters'];
    if (kind == null || km is! num || liters is! num || km < 3 || km > 80 || liters < 1 || liters > 100) return moto;
    return Vehicle(kind: kind, kmPerLiter: km.toDouble(), liters: liters.toDouble());
  }

  @override
  bool operator ==(Object other) =>
      other is Vehicle && other.kind == kind && other.kmPerLiter == kmPerLiter && other.liters == liters;

  @override
  int get hashCode => Object.hash(kind, kmPerLiter, liters);
}

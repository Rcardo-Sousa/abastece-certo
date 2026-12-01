/// Combustíveis, na ordem em que aparecem em toda a interface.
/// `apiValue` é o nome usado pela API (o mesmo da web).
enum Fuel {
  gasolina('gasolina', 'Gasolina', 'Gasolina'),
  etanol('etanol', 'Etanol', 'Etanol'),
  dieselS10('diesel_s10', 'Diesel S10', 'Diesel S10'),
  diesel('diesel', 'Diesel S500', 'Diesel S500'),
  gasolinaAditivada('gasolina_aditivada', 'Gasolina aditivada', 'Aditivada'),
  gnv('gnv', 'GNV', 'GNV');

  const Fuel(this.apiValue, this.label, this.shortLabel);

  final String apiValue;
  final String label;
  final String shortLabel;

  static Fuel? fromApi(String value) {
    for (final fuel in values) {
      if (fuel.apiValue == value) return fuel;
    }
    return null;
  }
}

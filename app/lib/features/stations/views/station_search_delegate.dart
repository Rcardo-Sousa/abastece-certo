import 'package:flutter/material.dart';

import '../../../core/format/formatters.dart';
import '../models/station.dart';
import '../repositories/stations_repository.dart';

/// Busca de postos por nome, bandeira, endereço ou cidade (Material SearchDelegate).
class StationSearchDelegate extends SearchDelegate<StationSummary?> {
  StationSearchDelegate(this._repository) : super(searchFieldLabel: 'Buscar posto ou bairro');

  final StationsRepository _repository;

  @override
  List<Widget> buildActions(BuildContext context) => [
        if (query.isNotEmpty) IconButton(tooltip: 'Limpar', onPressed: () => query = '', icon: const Icon(Icons.clear)),
      ];

  @override
  Widget buildLeading(BuildContext context) =>
      IconButton(tooltip: 'Voltar', onPressed: () => close(context, null), icon: const BackButtonIcon());

  @override
  Widget buildResults(BuildContext context) => _results(context);

  @override
  Widget buildSuggestions(BuildContext context) => _results(context);

  Widget _results(BuildContext context) {
    final text = query.trim();
    if (text.length < 2) {
      return const Padding(padding: EdgeInsets.all(24), child: Text('Digite pelo menos 2 letras.'));
    }
    return FutureBuilder<List<StationSummary>>(
      future: _repository.search(text),
      builder: (context, snapshot) {
        if (snapshot.connectionState != ConnectionState.done) return const LinearProgressIndicator();
        if (snapshot.hasError) {
          return const Padding(padding: EdgeInsets.all(24), child: Text('Não foi possível buscar agora.'));
        }
        final items = snapshot.data ?? const [];
        if (items.isEmpty) {
          return Padding(padding: const EdgeInsets.all(24), child: Text('Nada encontrado para “$text”.'));
        }
        return ListView.builder(
          itemCount: items.length,
          itemBuilder: (context, i) => ListTile(
            leading: const Icon(Icons.local_gas_station_outlined),
            title: Text(Fmt.stationLabel(items[i]), style: const TextStyle(fontWeight: FontWeight.w700)),
            subtitle: Text([items[i].address, items[i].city].whereType<String>().join(' · ')),
            onTap: () => close(context, items[i]),
          ),
        );
      },
    );
  }
}

import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

const DESCRIPTION = `
Preços de combustível de **Cuiabá e Várzea Grande (MT)**: postos no mapa, ranking pelo custo real,
painel de preços e envios dos motoristas. Usada pelo site (Nuxt) e pelo app Android (Flutter).

### De onde vêm os dados
- **Postos**: OpenStreetMap (nome fantasia e localização) ligados ao cadastro de revendedores da **ANP** pelo CNPJ.
- **Preços**: pesquisa semanal da ANP (\`source: "anp"\`) e preços informados por motoristas (\`source: "driver"\`).

### Convenções
- **Preços** em reais por litro (no GNV, por m³), com até 3 casas: \`6.499\` = R$ 6,499.
- **Distâncias e raios** em metros. **Coordenadas** em graus decimais (WGS 84).
- **Datas**: \`collectedOn\` é o dia da coleta (\`AAAA-MM-DD\`); \`createdAt\` é o instante em que o preço entrou no sistema (ISO 8601).
- **Combustíveis**: \`gasolina\`, \`gasolina_aditivada\`, \`etanol\`, \`diesel\` (S500), \`diesel_s10\`, \`gnv\`.
- Sem login. Envios de motoristas (POST) têm limite de **10 por minuto e 100 por dia por IP** (acima disso, 429).

### Erros
Todo erro tem o mesmo corpo: \`{ exception, code, message, data, statusCode, path }\`.
\`message\` vem em português, pronta para mostrar; \`code\` é estável para o cliente tratar
(ex.: \`StationHistoryService.STATION_NOT_FOUND\`, \`VALIDATION_ERROR\`).

### Cache
Cálculos agregados (ranking, painel, médias, comparação) ficam em cache no Redis por 2 a 5 minutos.
Quando entra um preço novo (motorista ou ANP), todo o cache de preços é invalidado na hora.
`;

/** Documentação interativa em /api (como no condominium-service); o JSON fica em /api-json. */
export function configSwagger(app: INestApplication) {
    const config = new DocumentBuilder()
        .setTitle('Abastece Certo API')
        .setDescription(DESCRIPTION)
        .setVersion('1.0')
        .addTag(
            'Station',
            'Postos: mapa, favoritos, busca, histórico, comparação com vizinhos e envios dos motoristas (preço e avaliação).',
        )
        .addTag(
            'Price',
            'Preços agregados da região: média por combustível, evolução semana a semana e quedas de preço.',
        )
        .addTag(
            'Ranking',
            'Onde vale a pena abastecer: postos ordenados pelo custo real (abastecimento + combustível gasto no trajeto).',
        )
        .addTag(
            'Dashboard',
            'Painel de preços: resumo, comparação entre combustíveis, distribuição por cidade e tabela por posto.',
        )
        .addTag('Healthcheck', 'Saúde da API (banco e Redis). Usado pelo Render e pelo aviso de conexão do site.')
        .addTag('Sandbox', 'Dados de teste para os system tests. **Só existe fora de produção.**')
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document, {
        customSiteTitle: 'Abastece Certo API',
        swaggerOptions: { docExpansion: 'none', defaultModelsExpandDepth: 0, tagsSorter: 'alpha' },
    });
}

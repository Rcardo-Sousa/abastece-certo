# Como o Abastece Certo funciona

Guia para explicar o projeto em aula. Ele segue a ordem em que dá para contar a história:
o problema, o que o app faz, de onde vêm os dados, como as peças conversam e como o código
está organizado. No fim há um roteiro de demonstração e respostas para perguntas prováveis.

---

## 1. O problema, em uma frase

Motoristas de aplicativo e motoboys de Cuiabá e Várzea Grande gastam muito com combustível e
não sabem, no meio do turno, **qual posto perto deles vale a pena**. Vale a pena não é só "o mais
barato": um posto R$ 0,10 mais barato a 8 km pode sair mais caro por causa do trajeto.

## 2. O que o app faz

| Tela | Para quê |
| --- | --- |
| **Mapa** | Postos ao redor, com o preço do combustível escolhido. Posto cinza = sem preço recente. O cartão "melhor custo" mostra onde vale abastecer agora. |
| **Detalhe do posto** | Preços de cada combustível, com **fonte e data** ("ANP, coleta de 25/11" ou "informado por motorista há 2 h"), comparação com os vizinhos, gráfico de evolução e avaliações. |
| **Informar preço / avaliar** | O motorista conta o preço que viu na bomba ou dá de 1 a 5 estrelas. Sem login. |
| **Ranking** | Postos ordenados pelo **custo real** (abastecimento + combustível gasto para ir e voltar). |
| **Favoritos** | Postos salvos **no próprio aparelho**, com aviso quando o preço baixa. |
| **Painel** | Números da região: média por combustível, evolução semana a semana, por cidade, quedas de preço. |

O mesmo back-end atende **duas interfaces**: o **site** (abre em qualquer navegador, celular ou
computador) e o **app Android**.

## 3. De onde vêm os dados

Tudo gratuito e real; nada é inventado.

| Fonte | O que dá | Como entra |
| --- | --- | --- |
| **OpenStreetMap** (Overpass) | Onde ficam os postos e o nome fantasia ("Posto Papito") | `npm run stations:import`, uma vez |
| **ANP: cadastro de revendedores** (API pública) | CNPJ, bandeira, endereço e coordenadas oficiais de cada posto | junto com a importação de preços |
| **ANP: levantamento de preços** (CSV, dados abertos) | Preço por posto, uma amostra por semana | **sozinho, todo dia às 06:00** |
| **Motoristas** | Preço visto na bomba e avaliação | pelo app, a qualquer hora |
| **Nominatim** (OpenStreetMap) | Buscar endereço na caixa de busca do mapa | direto do site |

**O desafio dos dados:** o CSV de preços da ANP tem o CNPJ do posto, mas não a localização. O
cadastro da ANP tem CNPJ **e** coordenadas. Então o importador:

1. baixa o cadastro da ANP;
2. liga cada posto da ANP ao posto do OpenStreetMap que está a **até 100 m** (o par mais
   próximo primeiro, um para um);
3. cria os postos que não estão no mapa;
4. grava os preços **pelo CNPJ**.

**Por que os motoristas também informam preço:** a pesquisa da ANP é por amostra. São cerca
de 36 postos por semana, de mais de 200 na região. Sem os motoristas, a maioria dos postos
ficaria sem preço.

## 4. Arquitetura: como as peças conversam

```
   Fontes de dados                Back-end                       Telas
 ┌──────────────────┐        ┌──────────────────┐        ┌──────────────────┐
 │ ANP (CSV + API)  │──job──▶│                  │◀─HTTP──│ Site (Nuxt 4)    │
 │ OpenStreetMap    │──cmd──▶│   API NestJS     │        │ navegador        │
 │ Motoristas (app) │──POST─▶│                  │◀─HTTP──│ App Android      │
 └──────────────────┘        └───┬─────────┬────┘        │ (Flutter)        │
                                 │         │             └──────────────────┘
                          ┌──────▼───┐ ┌───▼─────┐
                          │PostgreSQL│ │  Redis  │
                          │+ PostGIS │ │ (cache) │
                          └──────────┘ └─────────┘
```

- **API (NestJS)**: o único lugar com regra de negócio. O site e o app só mostram o que ela
  devolve, então os dois sempre dão o mesmo resultado.
- **PostgreSQL + PostGIS**: guarda postos, preços e avaliações. O PostGIS é uma extensão
  geográfica: responde "quais postos estão a até 5 km deste ponto?" direto no banco.
- **Redis**: um cache em memória. Guarda por alguns minutos os cálculos pesados (ranking,
  painel, médias) para responder rápido.
- **Em produção**: tudo grátis. Site e API no **Render**, banco no **Neon**, Redis no
  **Upstash**. A API serve o site no mesmo endereço HTTPS.

## 5. O caminho de uma consulta

O motorista abre o mapa:

```
1. O site pega a localização do celular (GPS) ............. lat -15.60, lng -56.10
2. Chama a API:  GET /api/stations?lat=-15.60&lng=-56.10&radius=5000
3. A API valida os parâmetros ............................... lat entre -90 e 90? raio de 100 m a 20 km?
4. O PostgreSQL/PostGIS acha os postos no raio, com o último
   preço de cada combustível (até 30 dias) e as avaliações
5. A API devolve um JSON com a lista ...................... do mais próximo ao mais distante
6. O site desenha os marcadores no mapa (Leaflet)
```

Quando um motorista **informa um preço**:

```
POST /api/stations/{id}/prices  { "fuel": "etanol", "value": 4.39 }
  → valida: combustível conhecido? valor entre R$ 2 e R$ 15?
  → limite: no máximo 10 envios por minuto e 100 por dia, por pessoa (IP)
  → grava (um novo envio no mesmo dia substitui o anterior)
  → invalida o cache: ranking, médias e painel já consideram o preço novo
```

O site também protege contra erro de digitação: se o valor está mais de 20% longe da média da
região, pede para o motorista confirmar.

## 6. A regra principal: custo real

O ranking não ordena pelo preço da bomba. Ordena pelo que o motorista **gasta de verdade**:

```
custo real = litros × preço  +  combustível gasto para ir e voltar até o posto
trajeto    = (2 × distância em km ÷ km por litro) × preço
```

**Exemplo** (moto, 10 litros, 35 km/l):

| | Posto A | Posto B |
| --- | --- | --- |
| Preço | R$ 6,59 | R$ 6,29 |
| Distância | 1 km | 4 km |
| Abastecimento (10 × preço) | R$ 65,90 | R$ 62,90 |
| Trajeto (2 × km ÷ 35 × preço) | R$ 0,38 | R$ 1,44 |
| **Custo real** | **R$ 66,28** | **R$ 64,34** ← vale a pena |

Com 1 litro só, o trajeto pesaria mais que a economia e o posto perto ganharia. É por isso que
o app pergunta quanto o motorista vai abastecer e o consumo do veículo.

Outras regras:

- só entram preços de **até 15 dias**; até 7 dias, a confiança é "alta";
- a **economia** é comparada com o posto com preço **mais próximo**, que é onde o motorista
  abasteceria sem consultar o app;
- a distância é em linha reta, então o valor é apresentado como **estimativa**.

## 7. A importação automática (o job)

Todo dia às **06:00** (horário de Cuiabá), a API, sozinha:

1. **trava** a importação no banco: se uma importação manual estiver rodando, esta é ignorada,
   para as duas nunca gravarem juntas;
2. baixa o cadastro da ANP e liga os postos (seção 3);
3. procura na página de dados abertos os CSVs "últimas 4 semanas" e baixa;
4. grava só os preços novos (reimportar não duplica nada);
5. invalida o cache.

A ANP publica uma vez por semana; nos outros dias o job roda e não encontra nada novo. Se a ANP
estiver fora do ar, o erro vai para o log e **a API continua funcionando**.

## 8. Como o código está organizado

Cada parte segue um padrão de projeto profissional, para qualquer pessoa da equipe achar as coisas:

**API**, no padrão do projeto `condominium-service`:
- **uma pasta por rota**, sempre com os mesmos 5 arquivos:
  - `controller`: a URL;
  - `dto`: o que a rota aceita, com validação;
  - `service`: a regra;
  - `module`: liga as peças no Nest;
  - a classe de resposta: o formato do JSON;
- `domain/`: as regras usadas por mais de uma rota (cálculo do ranking, médias, importação da ANP);
- `libs/`: banco (entities e migrations), clientes da ANP e do OpenStreetMap, configuração;
- documentação interativa de todas as rotas (Swagger) em `/api`.

**Site**, no padrão do projeto `condominium-ui`:
- **uma pasta por tela**, com a tela, a store (estado da tela), a rota e os componentes dela;
- `services/`: um arquivo por rota da API, com o que ela espera e o que devolve;
- componentes reaproveitáveis (`<XButton>`, `<XModal>`, gráficos).

**App Android**, em MVVM:
- **Views** só desenham;
- **ViewModels** guardam o estado da tela;
- **Repositories** escondem de onde vêm os dados;
- **Services** fazem as chamadas HTTP.

**Testes:**
- API: unitários (regras isoladas), de sistema (chamam a API de verdade com dados de teste
  criados e apagados no próprio teste) e de integração (contra o banco);
- site: testes das telas e dos serviços;
- app: testes de formatação, JSON e ViewModels.

## 9. Tecnologias

| Parte | Tecnologias |
| --- | --- |
| Back-end | NestJS 12 (TypeScript), TypeORM, class-validator, Swagger, agendador (cron) |
| Dados | PostgreSQL 16 + PostGIS, Redis |
| Site | Nuxt 4 (Vue 3), TypeScript, Pinia, Tailwind 4, Leaflet |
| App | Flutter (Android), Riverpod, GoRouter, Dio |
| Infra | Docker Compose (local), GitHub, Render + Neon + Upstash (produção, plano grátis) |

## 10. Decisões e limites

- **Sem login**: menos atrito para quem está trabalhando. Favoritos ficam no aparelho; envios
  têm limite por IP.
- **Fonte e data em todo preço**: preço velho aparece esmaecido, e não como se fosse atual.
- **Avaliação só com estrelas**: sem comentários, então não há nada para moderar.
- **Limites conhecidos**:
  - a ANP é amostral e semanal;
  - a distância é em linha reta, não pela rua;
  - no plano grátis do Render a API dorme depois de 15 minutos parada e demora cerca de
    1 minuto para acordar (e, dormindo, o job das 06:00 não roda).

---

## Roteiro de demonstração (5 minutos)

> **Antes de começar:** abra o site uns 2 minutos antes, para o Render acordar.

1. **Mapa**: mostrar os postos e trocar o combustível (gasolina → etanol). Explicar o cinza
   (sem preço recente).
2. **Cartão "melhor custo"**: tocar e mostrar a economia em relação ao posto mais próximo.
3. **Detalhe de um posto**: fonte e data do preço, comparação com os vizinhos e gráfico.
4. **Ranking**: trocar moto por carro (40 litros, 12 km/l) e mostrar que a ordem muda.
   É o argumento do custo real.
5. **Informar preço**: digitar um valor absurdo (R$ 43,90), mostrar o aviso e cancelar.
6. **Painel**: média da região e evolução semana a semana.
7. *(Opcional, para quem é de computação)*: abrir `/api` e mostrar a documentação das rotas.

## Perguntas prováveis

| Pergunta | Resposta curta |
| --- | --- |
| Os preços são reais? | Sim: pesquisa oficial da ANP e preços informados por motoristas. Cada preço mostra a fonte e a data. |
| E se alguém informar preço falso? | Faixa de R$ 2 a 15, limite de envios por IP, aviso quando foge da média e a origem sempre visível ("informado por motorista"). |
| Por que não usar o Waze? | O preço do Waze depende só de usuários e muitas vezes está velho; aqui a base é a ANP, com data. E o Waze não calcula o custo real. |
| Por que a distância é em linha reta? | É simples, gratuita e rápida; para comparar postos próximos, a ordem quase não muda. Calcular pela rua exigiria um serviço de rotas. |
| Por que site **e** app? | O site abre em qualquer celular sem instalar; o app Android é a experiência nativa. Os dois usam a mesma API, então dão o mesmo resultado. |
| Quanto custa manter? | Nada: todos os serviços estão em planos gratuitos. |

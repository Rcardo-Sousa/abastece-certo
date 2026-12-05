/** Preço plausível (R$/litro ou R$/m³): fora disso é erro de digitação. Vale para ANP e motoristas. */
export const MIN_PRICE = 2;
export const MAX_PRICE = 15;

/** Preços mais antigos que isso não saem na busca de postos (o app ainda esmaece os de 15+ dias). */
export const STATION_PRICE_MAX_AGE_DAYS = 30;

/** Ranking e médias: só entram preços coletados há até 15 dias. */
export const RANKING_PRICE_MAX_AGE_DAYS = 15;

/** Até aqui o preço é considerado recente (confiança alta). */
export const FRESH_PRICE_DAYS = 7;

/** Queda que conta como "baixou": R$ 0,05 ou mais. */
export const PRICE_DROP_THRESHOLD = 0.049;

/** Fuso usado para o "dia" de um preço informado por motorista. */
export const PRICE_TIMEZONE = 'America/Cuiaba';

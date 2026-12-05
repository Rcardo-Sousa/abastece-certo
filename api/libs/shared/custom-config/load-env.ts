/**
 * Carrega o `.env` (se existir) para `process.env`. Variáveis já definidas no ambiente
 * (Render, terminal, testes) têm prioridade sobre o arquivo.
 */
try {
    process.loadEnvFile();
} catch {
    // Sem .env: usa só as variáveis do ambiente.
}

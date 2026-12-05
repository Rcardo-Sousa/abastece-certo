/** Lê uma variável obrigatória; falha na inicialização com mensagem clara se faltar. */
export function requireEnv(key: string): string {
    const value = process.env[key]?.trim();
    if (!value) throw new Error(`Variável de ambiente obrigatória ausente: ${key}`);
    return value;
}

/** Lê uma variável opcional; vazio vira `undefined`. */
export function optionalEnv(key: string): string | undefined {
    const value = process.env[key]?.trim();
    return value ? value : undefined;
}

/** "true"/"false" → boolean; ausente usa `fallback`; qualquer outro valor é erro. */
export function booleanEnv(key: string, fallback: boolean): boolean {
    const value = optionalEnv(key);
    if (value === undefined) return fallback;
    if (value === 'true') return true;
    if (value === 'false') return false;
    throw new Error(`${key} deve ser true ou false: ${JSON.stringify(value)}`);
}

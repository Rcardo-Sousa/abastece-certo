/** "Várzea  Grande" → "VARZEA GRANDE": compara sem acento, caixa ou espaço extra. */
export function normalizeKey(value: string): string {
    return value.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toUpperCase();
}

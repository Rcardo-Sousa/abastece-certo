/** Região atendida pelo app, como a ANP escreve (sem acento, maiúsculas). */
export const ANP_STATE = 'MT';
export const ANP_CITIES = ['CUIABA', 'VARZEA GRANDE'] as const;

const CITY_LABELS: Record<string, string> = {
    CUIABA: 'Cuiabá',
    'VARZEA GRANDE': 'Várzea Grande',
};

export function cityLabel(anpCity: string): string {
    return CITY_LABELS[anpCity] ?? anpCity;
}

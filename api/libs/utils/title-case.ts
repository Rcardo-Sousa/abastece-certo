const LOWERCASE_WORDS = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);

/** "AVENIDA RUBENS DE MENDONCA" → "Avenida Rubens de Mendonca". */
export function titleCase(value: string): string {
    return value
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .map((word, index) =>
            index > 0 && LOWERCASE_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1),
        )
        .join(' ');
}

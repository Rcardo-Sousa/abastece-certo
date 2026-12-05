/** Escapa `%`, `_` e `\` para usar um texto do usuário dentro de um ILIKE. */
export function escapeLike(text: string): string {
    return text.replace(/[%_\\]/g, '\\$&');
}

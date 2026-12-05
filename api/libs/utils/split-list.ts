/** "a, b,,c" → ["a", "b", "c"]. Aceita também um array (query `?ids=a&ids=b`). */
export function splitList(value: unknown): string[] {
    const parts: unknown[] = Array.isArray(value) ? value : typeof value === 'string' ? value.split(',') : [];
    return parts
        .filter((part): part is string | number => typeof part === 'string' || typeof part === 'number')
        .map((part) => String(part).trim())
        .filter(Boolean);
}

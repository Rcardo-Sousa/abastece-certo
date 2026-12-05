/** Arredonda para centavos: 1.2349 → 1.23. */
export function roundCents(value: number): number {
    return Math.round(value * 100) / 100;
}

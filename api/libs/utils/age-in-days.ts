/** Dias entre a data da coleta ("AAAA-MM-DD") e hoje, sem o fuso deslocar o dia. */
export function ageInDays(collectedOn: string, today: Date): number {
    const [year = 0, month = 1, day = 1] = collectedOn.split('-').map(Number);
    const collected = Date.UTC(year, month - 1, day);
    const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    return Math.max(0, Math.round((now - collected) / 86_400_000));
}

/** "09.001.879/0006-75" → "09001879000675". */
export function onlyDigits(value: string): string {
    return value.replace(/\D/g, '');
}

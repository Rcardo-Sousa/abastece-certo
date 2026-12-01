/** "Várzea  Grande" → "VARZEA GRANDE": compara sem acento, caixa ou espaço extra. */
export function normalizeKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

const LOWERCASE_WORDS = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);
const COMPANY_SUFFIXES = /(\s*-\s*|\s+)(LTDA|EIRELI|EPP|ME|S\/A|S\.A\.?|SA)\.?$/i;

/** "AVENIDA RUBENS DE MENDONCA" → "Avenida Rubens de Mendonca". */
export function titleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((word, i) =>
      i > 0 && LOWERCASE_WORDS.has(word)
        ? word
        : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(' ');
}

/** "REDE DE POSTOS 3R LTDA - ME" → "Rede de Postos 3R". */
export function prettyCompanyName(razaoSocial: string): string {
  let name = razaoSocial.trim();
  while (COMPANY_SUFFIXES.test(name)) name = name.replace(COMPANY_SUFFIXES, '');
  // Mantém siglas com dígito em maiúsculas (3R, F1).
  return titleCase(name).replace(/\b(\d+[a-z]+|[a-z]+\d+)\b/g, (w) => w.toUpperCase());
}

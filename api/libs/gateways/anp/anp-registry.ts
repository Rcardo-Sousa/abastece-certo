import { normalizeKey } from '#lib/utils/normalize-key.js';
import { onlyDigits } from '#lib/utils/only-digits.js';
import { prettyCompanyName } from '#lib/utils/pretty-company-name.js';
import { titleCase } from '#lib/utils/title-case.js';
import { cityLabel } from './anp-region.js';

/**
 * API pública de revendedores da ANP: cadastro dos postos em operação, com CNPJ
 * e coordenadas levantadas pela fiscalização.
 * Manual: gov.br/anp → painéis dinâmicos → api-revendedores-manual-usuario.pdf
 */
export const ANP_REGISTRY_URL = 'https://revendedoresapi.anp.gov.br/v1/combustivel';

export interface AnpRegistryRaw {
    cnpj: string;
    razaoSocial: string;
    endereco?: string;
    municipio: string;
    distribuidora?: string;
    latitude?: string;
    longitude?: string;
    produtos?: Array<{ produto: string }>;
}

export interface AnpRegistryPage {
    data: AnpRegistryRaw[];
    searchPageFilter?: { totalPagina?: number };
}

export interface AnpStation {
    cnpj: string;
    /** Razão social apresentável, usada quando o OSM não tem nome. */
    name: string;
    brand: string;
    address: string | null;
    city: string;
    lat: number;
    lng: number;
}

const BRAND_LABELS: Record<string, string> = {
    VIBRA: 'BR',
    RAIZEN: 'Shell',
    IPIRANGA: 'Ipiranga',
    'BANDEIRA BRANCA': 'Bandeira branca',
    IDAZA: 'Idaza',
    ALE: 'ALE',
};

/** Só postos de combustível automotivo (descarta os que vendem só querosene de aviação). */
const AUTOMOTIVE_PRODUCT = /GASOLINA C|ETANOL|DIESEL|GAS NATURAL VEICULAR/;

export function brandFromDistributor(distributor: string | undefined): string {
    const key = normalizeKey(distributor ?? '');
    if (!key) return 'Bandeira branca';
    return BRAND_LABELS[key] ?? titleCase(key);
}

/** "AVENIDA X,  1783" → "Avenida X, 1783"; "S/Nº" → "s/n". */
function prettyAddress(raw: string | undefined): string | null {
    const value = (raw ?? '').replace(/\s+/g, ' ').trim();
    if (!value) return null;
    return titleCase(value)
        .replace(/\s*,\s*/g, ', ')
        .replace(/S\/n[ºo°]?/gi, 's/n');
}

/** Converte um registro da API; null se não tiver coordenada ou não for automotivo. */
export function toAnpStation(raw: AnpRegistryRaw): AnpStation | null {
    const lat = Number(raw.latitude);
    const lng = Number(raw.longitude);
    const cnpj = onlyDigits(raw.cnpj ?? '');
    if (!raw.latitude || !raw.longitude || !Number.isFinite(lat) || !Number.isFinite(lng)) {
        return null;
    }
    if (cnpj.length !== 14) return null;
    const products = (raw.produtos ?? []).map((p) => normalizeKey(p.produto));
    if (!products.some((p) => AUTOMOTIVE_PRODUCT.test(p))) return null;

    return {
        cnpj,
        name: prettyCompanyName(raw.razaoSocial ?? '').slice(0, 200),
        brand: brandFromDistributor(raw.distribuidora).slice(0, 100),
        address: prettyAddress(raw.endereco)?.slice(0, 300) ?? null,
        city: cityLabel(normalizeKey(raw.municipio ?? '')),
        lat,
        lng,
    };
}

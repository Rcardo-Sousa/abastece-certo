import type { Ranking } from '#apps/ranking/src/ranking/ranking.js';
import type { RankingDto } from '#apps/ranking/src/ranking/ranking.dto.js';
import { useGet } from '../../@utils/use-get.js';

export function apiRanking(payload: Partial<RankingDto>) {
    return useGet<Ranking>('ranking', payload);
}

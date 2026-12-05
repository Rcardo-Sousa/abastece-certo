import { BaseResponseError } from '~/services/@base/base-response-error'

/**
 * Mensagem para mostrar ao usuário a partir de um erro de requisição:
 * 429 → limite de envios; 4xx → a mensagem da API; resto → `fallback`.
 */
export function apiErrorMessage(error: unknown, fallback = 'Não foi possível concluir agora. Tente de novo.'): string {
  if (!(error instanceof BaseResponseError)) return fallback
  if (error.status === 429) return 'Muitos envios seguidos. Tente de novo em alguns minutos.'
  if (error.status >= 400 && error.status < 500) return error.message
  return fallback
}

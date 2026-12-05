/**
 * Erro de uma chamada HTTP, já normalizado: status e a mensagem que a API mandou.
 * Toda falha de `useRequest` vira um `BaseResponseError` (status 0 = sem conexão).
 */
export class BaseResponseError extends Error {
  readonly status: number
  readonly data?: unknown

  constructor(status: number, message: string, data?: unknown) {
    super(message)
    this.name = 'BaseResponseError'
    this.status = status
    this.data = data
  }
}

import { ref, watch, type Ref } from 'vue'

/**
 * Ref salvo no aparelho (localStorage). Sem login, é assim que favoritos,
 * veículo e combustível preferido sobrevivem entre visitas.
 * `isValid` descarta o que estiver corrompido ou de uma versão antiga.
 */
export function persistentRef<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): Ref<T> {
  let initial = fallback
  try {
    const stored = localStorage.getItem(key)
    if (stored !== null) {
      const parsed: unknown = JSON.parse(stored)
      if (isValid(parsed)) initial = parsed
    }
  } catch {
    // localStorage indisponível (modo privado) ou JSON inválido: usa o padrão.
  }
  const state = ref(initial) as Ref<T>
  watch(
    state,
    (value) => {
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch {
        // Sem espaço ou sem permissão: segue só em memória.
      }
    },
    { deep: true },
  )
  return state
}

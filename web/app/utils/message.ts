import useLayoutStore from '~/stores/layout/layout.store'

/** Mostra um aviso verde (ex.: "Obrigado pela avaliação!"). */
export function showSuccess(text: string) {
  useLayoutStore().showMessage(MessageTypeEnum.SUCCESS, text)
}

/** Mostra um aviso vermelho de erro. */
export function showFail(text: string) {
  useLayoutStore().showMessage(MessageTypeEnum.FAIL, text, 6000)
}

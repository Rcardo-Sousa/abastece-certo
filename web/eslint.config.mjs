// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

/** Regras do Nuxt (@nuxt/eslint) + ajustes do projeto. A formatação fica com o Prettier. */
export default withNuxt({
  rules: {
    // Vue 3 aceita mais de um elemento na raiz do template (fragmentos).
    'vue/no-multiple-template-root': 'off',
    // Props opcionais em TypeScript já são `undefined` por padrão.
    'vue/require-default-prop': 'off',
    // Deixa o Prettier decidir `<input>` vs `<input />`.
    'vue/html-self-closing': 'off',
  },
})

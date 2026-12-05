import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    /** Área do menu a que a rota pertence (destaca o item certo no cabeçalho). */
    nav?: 'map' | 'ranking' | 'favorites' | 'dashboard'
  }
}

export {}

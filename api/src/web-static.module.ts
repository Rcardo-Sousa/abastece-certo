import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { type DynamicModule, Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';

/** Pastas onde o build do Vue pode estar (Render monorepo ou cópia em public/). */
function resolveWebDist(): string | null {
  const fromEnv = process.env.WEB_DIST?.trim();
  const candidates = [
    fromEnv,
    join(import.meta.dirname, '..', '..', 'web', 'dist'),
    join(import.meta.dirname, '..', 'public'),
  ].filter((p): p is string => Boolean(p));
  return candidates.find((path) => existsSync(join(path, 'index.html'))) ?? null;
}

/**
 * Serve o site Vue no mesmo host da API (produção no Render).
 * Localmente a pasta não existe e o módulo fica vazio — o Vite continua na 5173.
 */
@Module({})
export class WebStaticModule {
  static register(): DynamicModule {
    const rootPath = resolveWebDist();
    if (!rootPath) {
      return { module: WebStaticModule };
    }
    return {
      module: WebStaticModule,
      imports: [
        ServeStaticModule.forRoot({
          rootPath,
          // Deixa /api/* com os controllers Nest; o resto vira o SPA.
          exclude: ['/api/(.*)'],
        }),
      ],
    };
  }
}

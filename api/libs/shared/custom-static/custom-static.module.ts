import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { type DynamicModule, Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';

/**
 * Pastas onde o build do site pode estar: WEB_DIST, `../web/dist` (o Render roda a
 * API de dentro de `api/`) ou uma cópia em `api/public`.
 */
function resolveWebDist(): string | null {
    const candidates = [
        process.env.WEB_DIST?.trim(),
        join(process.cwd(), '..', 'web', 'dist'),
        join(process.cwd(), 'public'),
    ].filter((path): path is string => Boolean(path));
    return candidates.find((path) => existsSync(join(path, 'index.html'))) ?? null;
}

/**
 * Serve o site (Nuxt, gerado em web/dist) no mesmo host da API (produção no Render).
 * Localmente a pasta não existe e o módulo fica vazio: o Nuxt continua na 5173.
 */
@Module({})
export class CustomStaticModule {
    static register(): DynamicModule {
        const rootPath = resolveWebDist();
        if (!rootPath) return { module: CustomStaticModule };

        return {
            module: CustomStaticModule,
            imports: [
                ServeStaticModule.forRoot({
                    rootPath,
                    // Deixa /api/* com os controllers Nest; o resto vira o site.
                    exclude: ['/api/{*path}'],
                }),
            ],
        };
    }
}

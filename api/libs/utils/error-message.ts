/** Texto de um erro qualquer (Error ou não), para logs. */
export function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

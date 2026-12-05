import { isNone } from './is-none.js';

/** O contrário de `isNone`: tem valor. */
export function isDefined<T>(value: T | null | undefined | ''): value is T {
    return !isNone(value);
}

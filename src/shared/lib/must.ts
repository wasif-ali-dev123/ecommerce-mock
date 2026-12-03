/** Narrow away undefined/null, failing loudly if a "can't happen" lookup misses. */
export function must<T>(value: T | null | undefined, message: string): T {
  if (value === undefined || value === null) throw new Error(message)
  return value
}

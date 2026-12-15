// Returns a new object containing only the allowed keys.
// Prevents clients from writing fields like `_id`, `role` or `createdAt`.
export const pick = <K extends string>(
  source: unknown,
  allowedKeys: readonly K[]
): Partial<Record<K, unknown>> => {
  if (typeof source !== 'object' || source === null) return {};

  return Object.fromEntries(
    allowedKeys
      .filter((key) => Object.hasOwn(source, key))
      .map((key) => [key, (source as Record<string, unknown>)[key]])
  ) as Partial<Record<K, unknown>>;
};

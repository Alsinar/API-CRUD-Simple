// Returns a new object containing only the allowed keys.
// Prevents clients from writing fields like `_id`, `role` or `createdAt`.
const pick = (source, allowedKeys) =>
  Object.fromEntries(
    allowedKeys
      .filter((key) => source && Object.hasOwn(source, key))
      .map((key) => [key, source[key]])
  );

module.exports = pick;

/**
 * Route params always arrive as strings. Our bigint identity columns only
 * ever contain digits, so reject anything else before it reaches Postgres
 * — otherwise a non-numeric id (e.g. "abc") throws "invalid input syntax
 * for type bigint" (22P02), which isn't handled by the usual
 * PGRST116/"not found" branch and leaks a raw Postgres error as a 500.
 */
export function parseNumericId(id: string): number | null {
  if (!/^\d+$/.test(id)) return null;
  const n = Number(id);
  return Number.isSafeInteger(n) ? n : null;
}

export function validateMarketingSources(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const sources = [
    ...new Set(
      value.filter((source): source is string => typeof source === "string" && !!source.trim()),
    ),
  ];
  return sources.length ? sources : undefined;
}

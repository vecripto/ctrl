export type SearchField<T> = keyof T | ((item: T) => string | number | null | undefined);

export function matchesSearch<T>(item: T, query: string, fields: SearchField<T>[]): boolean {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return true;
  }

  return fields.some((field) => {
    const value = typeof field === 'function' ? field(item) : item[field];
    return value != null && String(value).toLowerCase().includes(normalizedQuery);
  });
}

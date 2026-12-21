export const RESOURCE_KEY_HEADER = 'X-Resource-Key';

export function resourceHeaders(resourceKey: string): Record<string, string> {
  return { [RESOURCE_KEY_HEADER]: resourceKey };
}

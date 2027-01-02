import { environment } from '@/Core/Enviornment/Enviornment';

export function resolveApiAssetUrl(assetPath?: string | null): string {
  const value = assetPath?.trim();
  if (!value) return '';

  const normalized = value
    .replace(/\\/g, '/')
    .replace(/^~\/?/, '')
    .replace(/^wwwroot\/+/i, '');

  try {
    const apiOrigin = new URL(environment.apiBaseUrl || window.location.origin).origin;
    return new URL(normalized, `${apiOrigin}/`).toString();
  } catch {
    return normalized;
  }
}

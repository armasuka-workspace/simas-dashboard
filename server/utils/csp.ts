import { MAP_TILE_URL } from '../../shared/map'

/**
 * Content-Security-Policy for production responses.
 * img-src allows only the map tile origin (derived from MAP_TILE_URL, so changing the tile source updates it).
 * 'unsafe-inline' scripts: Nuxt SSR inlines its payload; tighten with nonces if needed.
 */
export function buildCsp(apiBaseUrl: string): string {
  const tileOrigin = new URL(MAP_TILE_URL.replace(/\{[a-z]\}/g, '0')).origin
  return [
    'default-src \'self\'',
    'script-src \'self\' \'unsafe-inline\'',
    'style-src \'self\' \'unsafe-inline\'',
    'font-src \'self\'',
    `img-src 'self' data: blob: ${tileOrigin}`,
    `connect-src 'self' ${apiBaseUrl}`.trim(),
    'object-src \'none\'',
    'base-uri \'self\'',
    'form-action \'self\'',
    'frame-ancestors \'none\''
  ].join('; ')
}

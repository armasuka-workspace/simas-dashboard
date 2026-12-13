import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildCsp } from '../../server/utils/csp'
import { MAP_TILE_URL } from '../../shared/map'

const directive = (csp: string, name: string) =>
  csp.split('; ').find(d => d.startsWith(`${name} `)) ?? ''

describe('buildCsp', () => {
  const csp = buildCsp('https://api.example.test')
  const imgSrc = directive(csp, 'img-src')

  it('allows the map tile origin in img-src and nothing else external', () => {
    const tileOrigin = new URL(MAP_TILE_URL.replace(/\{[a-z]\}/g, '0')).origin
    expect(imgSrc).toBe(`img-src 'self' data: blob: ${tileOrigin}`)
  })

  it('has no wildcard or plain http sources', () => {
    expect(csp).not.toMatch(/\*/)
    expect(csp).not.toMatch(/\shttp:/)
  })

  it('puts the API base URL in connect-src', () => {
    expect(directive(csp, 'connect-src')).toBe('connect-src \'self\' https://api.example.test')
  })

  it('SchoolMap uses the shared tile constant, not its own URL', () => {
    const src = readFileSync('app/components/dashboard/SchoolMap.vue', 'utf8')
    expect(src).toContain('MAP_TILE_URL')
    expect(src).not.toMatch(/tileLayer\(\s*['"`]/)
  })
})

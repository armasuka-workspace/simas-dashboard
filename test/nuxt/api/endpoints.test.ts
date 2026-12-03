import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildPath, ENDPOINTS } from '~/api/core/endpoints'
import type { EndpointDef } from '~/api/core/endpoints'

const CONTRACT = resolve(process.cwd(), 'docs/api/SIMAS_API_Contract.md')

interface ContractRow { n: number, method: string, path: string, auth: string, role: string | null }

const KNOWN_ROLES = ['super_admin', 'admin_sekolah', 'tenaga_pendidik']

/** Reads the endpoint index (contract section 2). The role cell can be `—`, `Tidak disebutkan` or `super_admin (berdasarkan deskripsi)`. */
function readContractRows(): ContractRow[] {
  const text = readFileSync(CONTRACT, 'utf8')
  const section = text.slice(text.indexOf('## 2. Indeks Endpoint'), text.indexOf('## 3. Detail Endpoint'))
  const rows: ContractRow[] = []
  for (const line of section.split('\n')) {
    const m = line.match(/^\|\s*(\d+)\s*\|\s*`(\w+)`\s*\|\s*`([^`]+)`\s*\|\s*(\w+)\s*\|\s*`([^`]+)`\s*\|/)
    if (!m) continue
    const roleWord = m[5]!.split(' ')[0]!
    rows.push({ n: Number(m[1]), method: m[2]!, path: m[3]!, auth: m[4]!, role: KNOWN_ROLES.includes(roleWord) ? roleWord : null })
  }
  return rows
}

const entries = Object.entries(ENDPOINTS) as Array<[string, EndpointDef]>

describe('ENDPOINTS manifest vs the contract (drift guard)', () => {
  const rows = readContractRows()

  it('the contract file is where the project says it is and lists 45 endpoints', () => {
    expect(rows).toHaveLength(45)
    expect(rows.map(r => r.n)).toEqual(Array.from({ length: 45 }, (_, i) => i + 1))
  })

  it('has exactly one manifest entry per contract endpoint', () => {
    expect(entries).toHaveLength(45)
    expect(entries.map(([, d]) => d.n).sort((a, b) => a - b)).toEqual(rows.map(r => r.n))
  })

  it.each(rows)('#$n $method $path matches the manifest', (row) => {
    const entry = entries.find(([, d]) => d.n === row.n)
    expect(entry, `manifest entry for #${row.n}`).toBeDefined()
    const [key, def] = entry!

    expect(def.method, `${key} method`).toBe(row.method)
    expect(def.path, `${key} path`).toBe(row.path)
    expect(def.role ?? null, `${key} role`).toBe(row.role)
    // The contract labels #4 "Public" but needs the temp token as Bearer (contract 2.2).
    const expectedAuth = row.n === 4 ? 'temp' : row.auth === 'Public' ? 'none' : 'bearer'
    expect(def.auth, `${key} auth`).toBe(expectedAuth)
  })

  it('only #4 uses the temp token', () => {
    expect(entries.filter(([, d]) => d.auth === 'temp').map(([, d]) => d.n)).toEqual([4])
  })

  it('keeps the two path families apart: /auth/... only for #1-#4, /api/v1/... for the rest', () => {
    for (const [key, def] of entries) {
      const isAuthFamily = def.path.startsWith('/auth/')
      const isAppFamily = def.path.startsWith('/api/v1/')
      expect(isAuthFamily !== isAppFamily, key).toBe(true)
      expect(isAuthFamily, key).toBe(def.n <= 4)
    }
  })

  it('has unique method+path pairs', () => {
    expect(new Set(entries.map(([, d]) => `${d.method} ${d.path}`)).size).toBe(45)
  })

  it('marks only the parent / KYC / student endpoints (#14-#18) as out of scope', () => {
    expect(entries.filter(([, d]) => d.outOfScope).map(([, d]) => d.n)).toEqual([14, 15, 16, 17, 18])
  })

  it('every {placeholder} can be built', () => {
    for (const [key, def] of entries) {
      const names = [...def.path.matchAll(/\{(\w+)\}/g)].map(m => m[1]!)
      const params = Object.fromEntries(names.map(n => [n, 'abc']))
      expect(() => buildPath(def.path, params), key).not.toThrow()
      expect(buildPath(def.path, params), key).not.toContain('{')
    }
  })
})

describe('buildPath', () => {
  it('returns a path without placeholders unchanged', () => {
    expect(buildPath('/api/v1/schools/me')).toBe('/api/v1/schools/me')
  })

  it('fills placeholders and URL-encodes values', () => {
    expect(buildPath('/api/v1/schools/{id}/verify', { id: 'a b/c' })).toBe('/api/v1/schools/a%20b%2Fc/verify')
    expect(buildPath('/a/{id}/b/{schedule_id}', { id: 1, schedule_id: 2 })).toBe('/a/1/b/2')
  })

  it('throws instead of building a half-filled URL', () => {
    expect(() => buildPath('/api/v1/schools/{id}')).toThrow('Missing path parameter "id"')
    expect(() => buildPath('/api/v1/schools/{id}', { id: '' })).toThrow('Missing path parameter "id"')
  })
})

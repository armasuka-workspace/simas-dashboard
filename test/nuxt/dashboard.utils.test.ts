import { describe, expect, it } from 'vitest'
import { countUpValue, donutArcs, easeOutCubic, formatCompact, formatCoordinates, formatNumber, niceTicks } from '~/utils/dashboard'

describe('formatNumber', () => {
  it('groups thousands with commas, as the design writes them', () => {
    expect(formatNumber(13245890)).toBe('13,245,890')
    expect(formatNumber(0)).toBe('0')
  })
})

describe('formatCompact', () => {
  it.each([
    [0, '0'],
    [800_000, '800k'],
    [1_500, '1.5k'],
    [1_000_000, '1.0M'],
    [1_200_000, '1.2M']
  ])('%d -> %s', (value, expected) => {
    expect(formatCompact(value)).toBe(expected)
  })
})

describe('niceTicks', () => {
  it('starts at 0, is evenly spaced and reaches the max', () => {
    const ticks = niceTicks(182)
    expect(ticks[0]).toBe(0)
    expect(ticks.at(-1)).toBeGreaterThanOrEqual(182)
    const step = ticks[1]! - ticks[0]!
    ticks.slice(1).forEach((t, i) => expect(t - ticks[i]!).toBeCloseTo(step))
  })

  it('uses round steps', () => {
    expect(niceTicks(182)).toEqual([0, 50, 100, 150, 200])
    expect(niceTicks(1_100_000)).toEqual([0, 500_000, 1_000_000, 1_500_000])
  })

  it('never returns an empty or zero-height axis', () => {
    expect(niceTicks(0)).toEqual([0, 1])
    expect(niceTicks(Number.NaN)).toEqual([0, 1])
  })
})

describe('formatCoordinates', () => {
  it('prints longitude first, like the design', () => {
    expect(formatCoordinates(-6.5971, 106.7942)).toBe('106.7942, -6.5971')
  })
})

describe('countUpValue', () => {
  it('starts at 0, ends exactly on the target and never passes it', () => {
    expect(countUpValue(13_245_890, 0, 900)).toBe(0)
    expect(countUpValue(13_245_890, 900, 900)).toBe(13_245_890)
    expect(countUpValue(13_245_890, 5_000, 900)).toBe(13_245_890)
    for (let t = 0; t <= 900; t += 50) expect(countUpValue(1000, t, 900)).toBeLessThanOrEqual(1000)
  })

  it('only goes up, fast at first (ease-out)', () => {
    const values = [0, 100, 300, 600, 900].map(t => countUpValue(1000, t, 900))
    values.slice(1).forEach((v, i) => expect(v).toBeGreaterThanOrEqual(values[i]!))
    expect(countUpValue(1000, 450, 900)).toBeGreaterThan(500)
  })

  it('shows the target at once when there is no duration', () => {
    expect(countUpValue(42, 0, 0)).toBe(42)
  })

  it('easing is clamped to 0..1', () => {
    expect(easeOutCubic(-1)).toBe(0)
    expect(easeOutCubic(2)).toBe(1)
  })
})

describe('donutArcs', () => {
  const circumference = 2 * Math.PI * 50

  it('draws one arc per slice, clockwise, each starting where the last ended', () => {
    const arcs = donutArcs([50, 30, 20], 50, 0)
    expect(arcs).toHaveLength(3)
    expect(arcs[0]!.offset).toBe(0)
    expect(arcs[1]!.offset).toBeCloseTo(-0.5 * circumference)
    expect(arcs[2]!.offset).toBeCloseTo(-0.8 * circumference)
  })

  it('leaves a gap between slices but none for a lone slice', () => {
    expect(Number.parseFloat(donutArcs([1, 1], 50, 2)[0]!.dash)).toBeCloseTo(circumference / 2 - 2)
    expect(Number.parseFloat(donutArcs([5, 0], 50, 2)[0]!.dash)).toBeCloseTo(circumference)
  })

  it('draws nothing when every value is 0', () => {
    expect(donutArcs([0, 0], 50)).toEqual([{ dash: `0 ${circumference}`, offset: 0 }, { dash: `0 ${circumference}`, offset: 0 }])
  })
})

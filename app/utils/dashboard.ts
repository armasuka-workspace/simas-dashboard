/**
 * Pure helpers for the Super Admin home (Beranda): number formatting, chart axis, donut arcs, count-up.
 * Kept free of Vue so they are unit-tested directly (test/nuxt/dashboard.utils.test.ts).
 */

/** Figma writes numbers as 13,245,890. Change the locale here if the product wants Indonesian grouping (13.245.890). */
export const formatNumber = (value: number): string => value.toLocaleString('en-US')

/** Axis labels as in the design: 0, 800k, 1.0M, 1.2M */
export function formatCompact(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${+(value / 1_000).toFixed(1)}k`
  return String(Math.round(value))
}

/** Evenly spaced axis ticks from 0 up to a "round" number >= max. */
export function niceTicks(max: number, intervals = 4): number[] {
  if (!Number.isFinite(max) || max <= 0) return [0, 1]
  const rough = max / intervals
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = ([1, 2, 2.5, 5, 10].map(m => m * magnitude).find(s => s >= rough)) ?? 10 * magnitude
  const count = Math.ceil(max / step)
  return Array.from({ length: count + 1 }, (_, i) => +(i * step).toFixed(10))
}

export interface DonutArc {
  /** `stroke-dasharray` value */
  dash: string
  /** `stroke-dashoffset` value */
  offset: number
}

/**
 * Arcs for a donut drawn with one stroked circle per slice, clockwise from 12 o'clock
 * (rotate the svg group by -90deg). `gap` leaves a visible space between slices; a lone slice has none.
 */
export function donutArcs(values: number[], radius: number, gap = 2): DonutArc[] {
  const total = values.reduce((sum, v) => sum + v, 0)
  const circumference = 2 * Math.PI * radius
  if (total <= 0) return values.map(() => ({ dash: `0 ${circumference}`, offset: 0 }))

  const visible = values.filter(v => v > 0).length
  const space = visible > 1 ? gap : 0
  let used = 0
  return values.map((v) => {
    const full = (v / total) * circumference
    const arc = Math.max(full - space, 0)
    const result = { dash: `${arc} ${circumference - arc}`, offset: -used || 0 } // `|| 0` avoids -0
    used += full
    return result
  })
}

/** Count-up easing: fast start, soft landing. `t` runs 0..1. */
export const easeOutCubic = (t: number): number => 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3

/** The number shown `elapsed` ms into a count-up from 0 to `target`; never passes the target. */
export function countUpValue(target: number, elapsed: number, duration: number): number {
  if (duration <= 0 || elapsed >= duration) return target
  return Math.round(target * easeOutCubic(elapsed / duration))
}

/** The design prints coordinates as "longitude, latitude" (106.7942, -6.5971). */
export const formatCoordinates = (lat: number, lng: number): string => `${lng.toFixed(4)}, ${lat.toFixed(4)}`

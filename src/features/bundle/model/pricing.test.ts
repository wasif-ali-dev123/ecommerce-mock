import { describe, expect, it } from 'vitest'
import { catalog } from '@/entities/catalog'
import { buildReviewLines, computeTotals } from './pricing'
import { lineKey } from './quantity'
import { seededSelection } from './store'

describe('pricing', () => {
  it('reproduces the Figma totals for the seeded bundle', () => {
    const lines = buildReviewLines(seededSelection().quantities)
    expect(computeTotals(lines, catalog.shipping)).toEqual({
      totalCents: 18_789,
      compareTotalCents: 23_881,
      savingsCents: 5_092,
    })
  })

  it('orders review lines by section and labels non-primary variants', () => {
    const lines = buildReviewLines({
      [lineKey('wyze-cam-v4', 'white')]: 1,
      [lineKey('wyze-cam-v4', 'black')]: 2,
      [lineKey('cam-unlimited', 'default')]: 1,
      [lineKey('wyze-sense-hub', 'default')]: 1,
    })
    expect(lines.map((l) => l.label)).toEqual([
      'Wyze Cam v4',
      'Wyze Cam v4 (Black)',
      'Wyze Sense Hub (Required)',
      'Cam Unlimited',
    ])
    expect(lines[1]).toMatchObject({ quantity: 2, totalCents: 5_596, compareTotalCents: 7_196 })
    expect(lines.at(-1)).toMatchObject({ perMonth: true, editable: false })
  })

  it('uses the review price where Figma shows a different one (Pan v3)', () => {
    const [line] = buildReviewLines({ [lineKey('wyze-cam-pan-v3', 'white')]: 2 })
    expect(line).toMatchObject({ totalCents: 4_798, compareTotalCents: 5_798 })
  })

  it('never reports negative savings', () => {
    const totals = computeTotals([], { ...catalog.shipping, actualCents: 500 })
    expect(totals).toEqual({ totalCents: 500, compareTotalCents: 0, savingsCents: 0 })
  })
})

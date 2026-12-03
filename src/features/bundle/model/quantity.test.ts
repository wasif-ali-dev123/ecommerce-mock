import { describe, expect, it } from 'vitest'
import { productById } from '@/entities/catalog'
import { must } from '@/shared/lib/must'
import { clamp, lineKey, variantBounds } from './quantity'

const product = (id: string) => must(productById.get(id), id)

describe('variantBounds', () => {
  it('keeps a required product at one or more across all its variants', () => {
    const hub = product('wyze-sense-hub')
    expect(variantBounds(hub, 'default', { [lineKey(hub.id, 'default')]: 1 })).toEqual({ min: 1, max: Infinity })
  })

  it('lets one variant drop to zero when a sibling covers the minimum', () => {
    const cam = { ...product('wyze-cam-v4'), minQuantity: 1, maxQuantity: 3 }
    const qty = { [lineKey(cam.id, 'white')]: 1, [lineKey(cam.id, 'black')]: 2 }
    expect(variantBounds(cam, 'white', qty)).toEqual({ min: 0, max: 1 })
    expect(variantBounds(cam, 'black', qty)).toEqual({ min: 0, max: 2 })
  })

  it('clamps into range', () => {
    expect(clamp(-1, { min: 0, max: 5 })).toBe(0)
    expect(clamp(9, { min: 0, max: 5 })).toBe(5)
  })
})

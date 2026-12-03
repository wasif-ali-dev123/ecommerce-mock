import { describe, expect, it } from 'vitest'
import rawCatalog from './data/catalog.json'
import { catalog, parseCatalog, parseSeed, productsForStep, seed } from './index'

describe('catalog', () => {
  it('matches the Figma product set', () => {
    expect(catalog.products).toHaveLength(9)
    expect(productsForStep('cameras').map((p) => p.name)).toEqual([
      'Wyze Cam v4',
      'Wyze Cam Pan v3',
      'Wyze Cam Floodlight v2',
      'Wyze Duo Cam Doorbell',
      'Wyze Battery Cam Pro',
    ])
  })

  it('seeds the quantities shown in the design', () => {
    const qty = Object.fromEntries(
      seed.products.map((p) => [p.productId, Object.values(p.quantities).reduce((a, b) => a + b, 0)]),
    )
    expect(qty).toMatchObject({
      'wyze-cam-v4': 1,
      'wyze-cam-pan-v3': 2,
      'wyze-sense-motion-sensor': 2,
      'wyze-sense-hub': 1,
      'wyze-microsd-card-256gb': 2,
      'cam-unlimited': 1,
    })
  })

  it('rejects a compare-at price below the price', () => {
    const bad = structuredClone(rawCatalog)
    bad.products[0]!.basePricing.compareAtUnitPriceCents = 1
    expect(() => parseCatalog(bad)).toThrow()
  })

  it('rejects duplicate product ids', () => {
    const bad = structuredClone(rawCatalog)
    bad.products[1]!.id = bad.products[0]!.id
    expect(() => parseCatalog(bad)).toThrow(/duplicate product id/)
  })

  it('rejects a seed that references an unknown variant', () => {
    const bad = structuredClone(seed)
    bad.products[0]!.activeVariantId = 'purple'
    expect(() => parseSeed(bad, catalog)).toThrow(/unknown variant/)
  })
})

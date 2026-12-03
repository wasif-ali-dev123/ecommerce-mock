import { hasAsset } from './assets'
import rawCatalog from './data/catalog.json'
import rawSeed from './data/seed.json'
import { catalogSchema, seedSchema, type Catalog, type Product, type Seed } from './schema'

export * from './schema'
export { assetUrl } from './assets'

function assertAssets(catalog: Catalog) {
  const paths = [
    catalog.shipping.iconAsset,
    ...catalog.categories.map((c) => c.iconAsset),
    ...catalog.products.flatMap((p) => [
      p.imageAsset,
      p.reviewThumbnailAsset,
      ...p.variants.flatMap((v) => [v.imageAsset, v.swatchAsset]),
    ]),
  ].filter((path): path is string => Boolean(path))

  const missing = paths.filter((path) => !hasAsset(path))
  if (missing.length) throw new Error(`Catalog references missing assets: ${missing.join(', ')}`)
}

function assertSeed(seed: Seed, catalog: Catalog) {
  if (seed.catalogVersion !== catalog.catalogVersion) {
    throw new Error('Seed was written for a different catalog version')
  }
  for (const entry of seed.products) {
    const product = catalog.products.find((p) => p.id === entry.productId)
    if (!product) throw new Error(`Seed references unknown product "${entry.productId}"`)
    const variantIds = new Set(product.variants.map((v) => v.id))
    for (const id of [entry.activeVariantId, ...Object.keys(entry.quantities)]) {
      if (!variantIds.has(id)) throw new Error(`Seed references unknown variant "${entry.productId}/${id}"`)
    }
  }
}

export function parseCatalog(input: unknown): Catalog {
  const catalog = catalogSchema.parse(input)
  assertAssets(catalog)
  return catalog
}

export function parseSeed(input: unknown, catalog: Catalog): Seed {
  const seed = seedSchema.parse(input)
  assertSeed(seed, catalog)
  return seed
}

export const catalog = parseCatalog(rawCatalog)
export const seed = parseSeed(rawSeed, catalog)

export const productById: ReadonlyMap<string, Product> = new Map(
  catalog.products.map((p) => [p.id, p]),
)

const byOrder = <K extends string>(key: K) => (a: Record<K, number>, b: Record<K, number>) => a[key] - b[key]

export const builderSteps = catalog.categories.toSorted(byOrder('builderSortOrder'))
export const reviewSections = catalog.categories.toSorted(byOrder('reviewSortOrder'))
export const reviewProducts = catalog.products.toSorted(byOrder('reviewSortOrder'))

export function productsForStep(stepId: string): Product[] {
  return catalog.products
    .filter((p) => p.categoryId === stepId && p.visibleInBuilder)
    .toSorted(byOrder('builderSortOrder'))
}

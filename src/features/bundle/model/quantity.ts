import type { Product, Variant } from '@/entities/catalog'
import { must } from '@/shared/lib/must'

export type LineKey = `${string}:${string}`
export type Quantities = Readonly<Record<LineKey, number>>

export const lineKey = (productId: string, variantId: string): LineKey => `${productId}:${variantId}`

export const orderedVariants = (product: Pick<Product, 'variants'>): Variant[] =>
  product.variants.toSorted((a, b) => a.sortOrder - b.sortOrder)

/** The variant a product is known by without a colour suffix: first by sort order. */
export const primaryVariantId = (product: Pick<Product, 'variants'>): string =>
  must(orderedVariants(product)[0], 'product has no variants').id

export const hasVariantChoice = (product: Pick<Product, 'variants'>): boolean =>
  product.variants.length > 1

export const productTotal = (product: Product, quantities: Quantities): number =>
  product.variants.reduce((sum, v) => sum + (quantities[lineKey(product.id, v.id)] ?? 0), 0)

export interface Bounds {
  readonly min: number
  readonly max: number
}

/**
 * Min/max apply to the sum of a product's variants, so one variant's bounds
 * depend on how many of its siblings are already in the bundle.
 */
export function variantBounds(product: Product, variantId: string, quantities: Quantities): Bounds {
  const own = quantities[lineKey(product.id, variantId)] ?? 0
  const siblings = productTotal(product, quantities) - own
  return {
    min: Math.max(0, product.minQuantity - siblings),
    max: product.maxQuantity === undefined ? Infinity : Math.max(0, product.maxQuantity - siblings),
  }
}

export const clamp = (value: number, { min, max }: Bounds): number => Math.min(max, Math.max(min, value))

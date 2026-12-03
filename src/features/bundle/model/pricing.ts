import { productById, reviewProducts, reviewSections, type Pricing, type Shipping, type StepId } from '@/entities/catalog'
import { lineKey, orderedVariants, primaryVariantId, type LineKey, type Quantities } from './quantity'
import { must } from '@/shared/lib/must'

export interface ReviewLine {
  readonly key: LineKey
  readonly productId: string
  readonly variantId: string
  readonly stepId: StepId
  readonly label: string
  readonly thumbnail: string
  readonly quantity: number
  readonly editable: boolean
  readonly totalCents: number
  readonly compareTotalCents?: number
  readonly perMonth: boolean
}

export interface Totals {
  readonly totalCents: number
  readonly compareTotalCents: number
  readonly savingsCents: number
}

/** Price of one variant as the review panel shows it. */
export function reviewPrice(productId: string, variantId: string): Pricing {
  const product = must(productById.get(productId), `unknown product ${productId}`)
  const variant = product.variants.find((v) => v.id === variantId)
  return variant?.pricing ?? product.reviewPricing ?? product.basePricing
}

/** Price of one variant as its product card shows it. */
export function cardPrice(productId: string, variantId: string): Pricing {
  const product = must(productById.get(productId), `unknown product ${productId}`)
  const variant = product.variants.find((v) => v.id === variantId)
  return variant?.pricing ?? product.basePricing
}

/** Review lines grouped by review section, then product, then variant order. */
export function buildReviewLines(quantities: Quantities): ReviewLine[] {
  const products = reviewSections.flatMap((section) => reviewProducts.filter((p) => p.categoryId === section.id))
  return products.flatMap((product) =>
    orderedVariants(product).flatMap((variant): ReviewLine[] => {
      const key = lineKey(product.id, variant.id)
      const quantity = quantities[key] ?? 0
      if (quantity <= 0) return []

      const price = reviewPrice(product.id, variant.id)
      const name = product.reviewName ?? product.name
      return [
        {
          key,
          productId: product.id,
          variantId: variant.id,
          stepId: product.categoryId,
          label: variant.id === primaryVariantId(product) ? name : `${name} (${variant.name})`,
          thumbnail: product.reviewThumbnailAsset ?? variant.imageAsset ?? product.imageAsset,
          quantity,
          editable: product.quantityEditable,
          totalCents: price.unitPriceCents * quantity,
          compareTotalCents:
            price.compareAtUnitPriceCents === undefined ? undefined : price.compareAtUnitPriceCents * quantity,
          perMonth: price.billingInterval === 'month',
        },
      ]
    }),
  )
}

export function computeTotals(lines: readonly ReviewLine[], shipping: Shipping): Totals {
  let items = 0
  let compareItems = 0
  for (const line of lines) {
    items += line.totalCents
    compareItems += line.compareTotalCents ?? line.totalCents
  }
  const compareTotalCents =
    compareItems + (shipping.includeReferenceInCompareTotal ? shipping.referenceCents : 0)
  return {
    totalCents: items + shipping.actualCents,
    compareTotalCents,
    savingsCents: Math.max(0, compareTotalCents - items),
  }
}

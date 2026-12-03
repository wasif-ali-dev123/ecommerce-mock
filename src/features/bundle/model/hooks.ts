import { useShallow } from 'zustand/react/shallow'
import { catalog, productById, type Product, type StepId } from '@/entities/catalog'
import { useBundle } from './context'
import { buildReviewLines, computeTotals } from './pricing'
import { must } from '@/shared/lib/must'
import { lineKey, primaryVariantId, productTotal, variantBounds } from './quantity'

/** Everything a product card or row needs about one product's current selection. */
export function useProductSelection(product: Product) {
  const activeVariantId = useBundle((s) => s.activeVariant[product.id] ?? primaryVariantId(product))
  const quantities = useBundle(
    useShallow((s) =>
      Object.fromEntries(
        product.variants.map((v) => {
          const key = lineKey(product.id, v.id)
          return [key, s.quantities[key] ?? 0]
        }),
      ),
    ),
  )
  const step = useBundle((s) => s.step)
  const chooseVariant = useBundle((s) => s.chooseVariant)

  const quantity = quantities[lineKey(product.id, activeVariantId)] ?? 0
  const total = productTotal(product, quantities)

  return {
    activeVariantId,
    quantity,
    total,
    bounds: variantBounds(product, activeVariantId, quantities),
    increment: () => step(product.id, activeVariantId, 1),
    decrement: () => step(product.id, activeVariantId, -1),
    chooseVariant: (variantId: string) => chooseVariant(product.id, variantId),
  }
}

export function useSelectedCount(stepId: StepId): number {
  return useBundle((s) =>
    catalog.products.filter((p) => p.categoryId === stepId && productTotal(p, s.quantities) > 0).length,
  )
}

export function useReview() {
  const quantities = useBundle((s) => s.quantities)
  const lines = buildReviewLines(quantities)
  return { lines, totals: computeTotals(lines, catalog.shipping) }
}

export function useLineBounds(productId: string, variantId: string) {
  const product = must(productById.get(productId), `unknown product ${productId}`)
  return useBundle(useShallow((s) => variantBounds(product, variantId, s.quantities)))
}

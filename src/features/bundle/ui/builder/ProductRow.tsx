import { assetUrl, type Product } from '@/entities/catalog'
import { useProductSelection } from '@/features/bundle/model/hooks'
import { cardPrice } from '@/features/bundle/model/pricing'
import { cx } from '@/shared/lib/cx'
import { PriceTag } from '@/shared/ui/PriceTag'
import { Stepper } from '@/shared/ui/Stepper'

/** Compact product row used by the plan, sensors and accessories steps. */
export function ProductRow({ product }: { product: Product }) {
  const selection = useProductSelection(product)
  const variant = product.variants.find((v) => v.id === selection.activeVariantId)

  return (
    <article
      aria-label={product.name}
      className={cx(
        'grid min-h-[88px] grid-cols-[64px_minmax(0,1fr)] items-center gap-3 rounded-panel border-2 bg-white p-2.5',
        selection.total > 0 ? 'border-brand-border' : 'border-transparent',
      )}
    >
      <img src={assetUrl(variant?.imageAsset ?? product.imageAsset)} alt="" className="size-16 rounded-[5px] object-contain" />
      <div className="flex min-w-0 flex-col gap-2">
        <h3 className="font-g600 text-base leading-none font-semibold tracking-copy text-ink">{product.name}</h3>
        <div className="flex items-end justify-between gap-3">
          {product.quantityEditable ? (
            <Stepper
              tone="row"
              label={product.name}
              value={selection.quantity}
              min={selection.bounds.min}
              max={selection.bounds.max}
              onDecrement={selection.decrement}
              onIncrement={selection.increment}
            />
          ) : (
            <span />
          )}
          <PriceTag pricing={cardPrice(product.id, selection.activeVariantId)} />
        </div>
      </div>
    </article>
  )
}

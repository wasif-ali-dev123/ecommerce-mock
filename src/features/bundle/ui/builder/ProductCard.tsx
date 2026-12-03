import { assetUrl, type Product } from '@/entities/catalog'
import { useProductSelection } from '@/features/bundle/model/hooks'
import { cardPrice } from '@/features/bundle/model/pricing'
import { hasVariantChoice, orderedVariants, primaryVariantId } from '@/features/bundle/model/quantity'
import { cx } from '@/shared/lib/cx'
import { PriceTag } from '@/shared/ui/PriceTag'
import { Stepper } from '@/shared/ui/Stepper'
import { cardArt } from './artDirection'
import { VariantChips } from './VariantChips'

interface ProductCardProps {
  product: Product
  onLearnMore: (product: Product) => void
  className?: string
}

/**
 * Phone + desktop: image left (101px), details right.
 * Tablet (Frame 1736): image on top, details below; sizes scale with the card (cqw).
 */
export function ProductCard({ product, onLearnMore, className }: ProductCardProps) {
  const selection = useProductSelection(product)
  const variant = product.variants.find((v) => v.id === selection.activeVariantId)
  const art = cardArt(product)
  const titleId = `product-${product.id}-title`
  const selected = selection.total > 0

  return (
    <article
      aria-labelledby={titleId}
      style={art.style}
      className={cx(
        'relative grid grid-cols-[101px_minmax(0,1fr)] gap-[19px] rounded-panel border-2 bg-white p-[9px]',
        'tab:min-h-[331px] tab:grid-cols-1 tab:grid-rows-[1fr_auto] tab:py-[13px] tab:[container-type:inline-size]',
        art.minHeight,
        selected ? 'border-brand-border' : 'border-transparent',
        className,
      )}
    >
      {product.badgeText && (
        <span className="absolute top-[9px] left-[9px] z-10 rounded-panel bg-brand px-1.5 py-0.5 font-g600 text-xs leading-[15px] font-semibold text-white tab:top-[13px] tab:left-[9px]">
          {product.badgeText}
        </span>
      )}

      <div className="flex min-h-[137px] w-[101px] items-center justify-center overflow-hidden tab:h-full tab:min-h-0 tab:w-full">
        <img
          src={assetUrl(variant?.imageAsset ?? product.imageAsset)}
          alt={product.name}
          className={cx('max-h-[137px] w-full object-contain tab:h-full tab:max-h-full', art.image)}
        />
      </div>

      <div className={cx('flex min-w-0 flex-col', art.body)}>
        <h3 id={titleId} className="font-g600 text-base leading-none font-semibold tracking-copy text-ink tab:text-[clamp(18px,8.8845cqw,24px)]">
          {product.name}
        </h3>

        {product.description && (
          <p className="mt-1.5 font-g500 text-xs leading-copy font-medium text-ink-muted tab:mt-[clamp(6px,2.962cqw,8px)] tab:text-[clamp(14px,6.9102cqw,19px)]">
            {product.description}{' '}
            {product.learnMoreAction && (
              <button
                type="button"
                onClick={() => onLearnMore(product)}
                className="inline font-g600 font-semibold text-brand underline underline-offset-2 hover:no-underline"
              >
                Learn More
              </button>
            )}
          </p>
        )}

        {hasVariantChoice(product) && (
          <div className="mt-[7px] tab:mt-[clamp(7px,3.455cqw,9px)]">
            <VariantChips
              label={product.name}
              variants={orderedVariants(product)}
              value={selection.activeVariantId}
              highlight={selected || selection.activeVariantId !== primaryVariantId(product)}
              onChange={selection.chooseVariant}
            />
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-[7px] max-[323px]:flex-col max-[323px]:justify-end max-[323px]:gap-1 tab:mt-0 tab:flex-wrap tab:pt-[clamp(7px,3.455cqw,9px)]">
          <Stepper
            label={hasVariantChoice(product) && variant ? `${product.name} ${variant.name}` : product.name}
            value={selection.quantity}
            min={selection.bounds.min}
            max={selection.bounds.max}
            onDecrement={selection.decrement}
            onIncrement={selection.increment}
          />
          <PriceTag
            pricing={cardPrice(product.id, selection.activeVariantId)}
            className="tab:relative tab:bottom-0.5 tab:flex-row tab:items-baseline tab:gap-[clamp(3px,1.481cqw,4px)] tab:text-[clamp(16px,7.8973cqw,22px)]"
          />
        </div>
      </div>
    </article>
  )
}

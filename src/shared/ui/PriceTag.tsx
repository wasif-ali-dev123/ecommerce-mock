import type { Pricing } from '@/entities/catalog'
import { cx } from '@/shared/lib/cx'
import { formatMoney } from '@/shared/lib/money'

/** Card price: struck compare-at price above (or, on tablet, beside) the price. */
export function PriceTag({ pricing, className }: { pricing: Pricing; className?: string }) {
  return (
    <p
      className={cx(
        'flex shrink-0 flex-col items-end justify-center gap-[3px] font-g400 text-base leading-none tracking-copy whitespace-nowrap',
        className,
      )}
    >
      {pricing.compareAtUnitPriceCents !== undefined && (
        <s className="text-strike">
          <span className="sr-only">Was </span>
          {formatMoney(pricing.compareAtUnitPriceCents)}
        </s>
      )}
      <span className="text-secondary">
        {pricing.compareAtUnitPriceCents !== undefined && <span className="sr-only">Now </span>}
        {formatMoney(pricing.unitPriceCents)}
      </span>
    </p>
  )
}

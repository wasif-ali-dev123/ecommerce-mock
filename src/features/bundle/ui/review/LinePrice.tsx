import { cx } from '@/shared/lib/cx'
import { formatMoney } from '@/shared/lib/money'

interface LinePriceProps {
  cents: number
  compareCents?: number
  perMonth?: boolean
  className?: string
}

/** Review-panel price cell: struck reference price over the purple price (or FREE). */
export function LinePrice({ cents, compareCents, perMonth = false, className }: LinePriceProps) {
  const suffix = perMonth ? '/mo' : ''
  return (
    <p
      className={cx(
        'flex min-w-[58px] shrink-0 flex-col items-end justify-center font-g500 text-xs leading-4 tracking-row whitespace-nowrap md:text-sm',
        'tab:min-w-[clamp(58px,5.3211cqw,78px)] tab:text-[clamp(16px,1.4679cqw,22px)] tab:leading-[clamp(16px,1.4679cqw,22px)]',
        className,
      )}
    >
      {compareCents !== undefined && (
        <s className="text-gray-600">
          <span className="sr-only">Was </span>
          {formatMoney(compareCents)}
          {suffix}
        </s>
      )}
      <span className="font-g600 font-semibold text-brand">{cents === 0 ? 'FREE' : `${formatMoney(cents)}${suffix}`}</span>
    </p>
  )
}

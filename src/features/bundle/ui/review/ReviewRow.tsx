import { assetUrl, productById } from '@/entities/catalog'
import { useBundle } from '@/features/bundle/model/context'
import { useLineBounds } from '@/features/bundle/model/hooks'
import type { ReviewLine } from '@/features/bundle/model/pricing'
import { cx } from '@/shared/lib/cx'
import { Stepper } from '@/shared/ui/Stepper'
import { LinePrice } from './LinePrice'
import { must } from '@/shared/lib/must'

export function ReviewRow({ line }: { line: ReviewLine }) {
  const product = must(productById.get(line.productId), `unknown product ${line.productId}`)
  const bounds = useLineBounds(line.productId, line.variantId)
  const step = useBundle((s) => s.step)
  const isPlan = line.stepId === 'plan'
  // catalog `art.reviewRow: "compact"`: Figma draws the row 40px tall with a 41×40 thumbnail.
  const compact = product.art?.reviewRow === 'compact'
  const [firstWord, ...rest] = line.label.split(' ')

  return (
    <li
      className={cx(
        'grid items-center gap-x-2.5 tab:gap-x-[clamp(10px,0.9174cqw,13px)] tab:py-[clamp(3px,0.2752cqw,4px)]',
        'tab:min-h-[clamp(49.5px,4.5413cqw,67px)]',
        isPlan
          ? 'min-h-8 grid-cols-[auto_minmax(0,1fr)_auto]'
          : cx(
              compact ? 'min-h-10' : 'min-h-[41px]',
              'grid-cols-[41px_minmax(0,1fr)_80px_auto] tab:grid-cols-[clamp(41px,3.7615cqw,55px)_minmax(0,1fr)_clamp(80px,7.3394cqw,108px)_auto]',
            ),
      )}
    >
      <span
        className={cx(
          'flex shrink-0 items-center justify-center',
          isPlan
            ? 'h-[31px] w-[26px] tab:h-[clamp(31px,2.844cqw,42px)] tab:w-[clamp(26px,2.3853cqw,35px)]'
            : cx('w-[41px] overflow-hidden rounded-[5px] bg-white tab:size-[clamp(41px,3.7615cqw,55px)]', compact ? 'h-10' : 'h-[41px]'),
        )}
      >
        <img src={assetUrl(line.thumbnail)} alt="" className="size-full object-contain" />
      </span>

      {isPlan ? (
        <span className="min-w-0 font-g700 text-sm leading-none font-bold tracking-plan text-black md:text-base tab:text-[clamp(20px,1.8349cqw,27px)]">
          {firstWord} <span className="text-brand">{rest.join(' ')}</span>
        </span>
      ) : (
        <span className="min-w-0 font-g500 text-xs leading-4 font-medium tracking-row text-obsidian md:text-sm tab:text-[clamp(18px,1.6514cqw,24px)] tab:leading-[clamp(16px,1.4679cqw,22px)]">
          {line.label}
        </span>
      )}

      {line.editable && (
        <Stepper
          tone={product.minQuantity > 0 ? 'required' : 'review'}
          label={line.label}
          value={line.quantity}
          min={bounds.min}
          max={bounds.max}
          onDecrement={() => step(line.productId, line.variantId, -1)}
          onIncrement={() => step(line.productId, line.variantId, 1)}
        />
      )}

      <LinePrice
        cents={line.totalCents}
        compareCents={line.compareTotalCents}
        perMonth={line.perMonth}
        className="xl:min-w-[45px]"
      />
    </li>
  )
}

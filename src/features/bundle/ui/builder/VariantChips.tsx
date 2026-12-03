import type { KeyboardEvent } from 'react'
import { assetUrl, type Variant } from '@/entities/catalog'
import { cx } from '@/shared/lib/cx'
import { must } from '@/shared/lib/must'

interface VariantChipsProps {
  label: string
  variants: readonly Variant[]
  value: string
  /** Figma leaves the active chip neutral on an untouched card. */
  highlight: boolean
  onChange: (variantId: string) => void
}

const keyStep: Record<string, (i: number, n: number) => number> = {
  ArrowRight: (i, n) => (i + 1) % n,
  ArrowDown: (i, n) => (i + 1) % n,
  ArrowLeft: (i, n) => (i - 1 + n) % n,
  ArrowUp: (i, n) => (i - 1 + n) % n,
  Home: () => 0,
  End: (_, n) => n - 1,
}

/** Radio group of colour chips with roving tab index. */
export function VariantChips({ label, variants, value, highlight, onChange }: VariantChipsProps) {
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const move = keyStep[event.key]
    if (!move) return
    event.preventDefault()
    const target = move(index, variants.length)
    onChange(must(variants[target], 'variant index out of range').id)
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[target]?.focus()
  }

  return (
    <div role="radiogroup" aria-label={`${label} colour`} className="flex flex-wrap items-center gap-[5px] tab:gap-[clamp(5px,2.468cqw,7px)]">
      {variants.map((variant, index) => {
        const checked = variant.id === value
        return (
          <button
            key={variant.id}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => onChange(variant.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cx(
              'flex h-[26px] items-center gap-[5px] rounded-[2px] border-[0.5px] px-[7px] font-g500 text-2xs leading-none tracking-copy text-ink transition-colors',
              'tab:h-[clamp(26px,12.833cqw,35px)] tab:gap-[clamp(5px,2.468cqw,7px)] tab:px-[clamp(7px,3.455cqw,9px)] tab:text-[clamp(10px,4.936cqw,14px)]',
              checked && highlight ? 'border-savings bg-savings-tint' : 'border-gray-400 bg-white hover:border-gray-600',
            )}
          >
            {variant.swatchAsset && (
              <span className="relative size-3.5 shrink-0 tab:size-[clamp(14px,6.91cqw,19px)]">
                <img
                  src={assetUrl(variant.swatchAsset)}
                  alt=""
                  className="absolute top-1/2 left-1/2 max-w-none -translate-1/2 object-contain"
                />
              </span>
            )}
            {variant.name}
          </button>
        )
      })}
    </div>
  )
}

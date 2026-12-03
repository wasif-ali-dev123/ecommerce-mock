import { cx } from '@/shared/lib/cx'

type Tone = 'card' | 'row' | 'review' | 'required'

interface StepperProps {
  label: string
  value: number
  min: number
  max: number
  onDecrement: () => void
  onIncrement: () => void
  tone?: Tone
}

/**
 * Figma: 80×35 group, 24px hit area around a 20px square control.
 * On the tablet frame everything scales with the card/panel width (cqw).
 */
const cardFace = 'bg-gray-200 text-gray-600 group-hover:bg-gray-300 group-active:bg-gray-400 group-disabled:text-gray-400'

const toneStyles: Record<Tone, { group: string; hit: string; face: string; value: string }> = {
  /** Fixed size: list rows in the plan / sensors / accessories steps. */
  row: { group: 'w-20', hit: '', face: cardFace, value: 'font-g500 text-base leading-5' },
  /** Camera cards: scale with the card on the tablet frame. */
  card: {
    group: 'w-20 tab:relative tab:top-1.5 tab:h-[clamp(35px,17.275cqw,47px)] tab:w-[clamp(80px,39.486cqw,108px)]',
    hit: 'tab:size-[clamp(24px,11.846cqw,32px)]',
    face: `${cardFace} tab:size-[clamp(20px,9.872cqw,27px)] tab:text-[clamp(16px,7.8973cqw,22px)]`,
    value: 'font-g500 text-base leading-5 tab:min-w-[clamp(16px,7.8973cqw,22px)] tab:text-[clamp(16px,7.8973cqw,22px)]',
  },
  review: {
    group: 'w-[76px] translate-x-0.5 justify-self-end tab:h-[clamp(35px,3.211cqw,47px)] tab:w-[clamp(76px,6.9725cqw,103px)]',
    hit: 'tab:size-[clamp(24px,2.2018cqw,32px)]',
    face: 'bg-white text-gray-600 group-hover:bg-gray-200 group-active:bg-gray-300 group-disabled:bg-gray-200 group-disabled:text-gray-400 tab:size-[clamp(20px,1.8349cqw,27px)] tab:text-[clamp(16px,1.4679cqw,22px)]',
    value: 'font-g600 text-sm leading-4 font-semibold',
  },
  required: {
    group: 'w-[76px] translate-x-0.5 justify-self-end tab:h-[clamp(35px,3.211cqw,47px)] tab:w-[clamp(76px,6.9725cqw,103px)]',
    hit: 'tab:size-[clamp(24px,2.2018cqw,32px)]',
    face: 'border border-gray-400 bg-control-required text-secondary group-hover:bg-gray-300 group-active:bg-gray-400 group-disabled:bg-control-required tab:size-[clamp(20px,1.8349cqw,27px)] tab:text-[clamp(16px,1.4679cqw,22px)]',
    value: 'font-g600 text-sm leading-4 font-semibold',
  },
}

export function Stepper({ label, value, min, max, onDecrement, onIncrement, tone = 'card' }: StepperProps) {
  const style = toneStyles[tone]

  const control = (sign: '−' | '+', action: 'Decrease' | 'Increase', disabled: boolean, onClick: () => void) => (
    <button
      type="button"
      aria-label={`${action} ${label} quantity`}
      disabled={disabled}
      onClick={onClick}
      className={cx('group flex size-6 items-center justify-center rounded-[4px] disabled:cursor-not-allowed', style.hit)}
    >
      <span
        aria-hidden="true"
        className={cx(
          'flex size-5 items-center justify-center rounded-[4px] font-g600 text-base leading-none transition-colors',
          style.face,
        )}
      >
        {sign}
      </span>
    </button>
  )

  return (
    <div
      role="group"
      aria-label={`${label} quantity`}
      className={cx('flex h-[35px] shrink-0 items-center justify-between', style.group)}
    >
      {control('−', 'Decrease', value <= min, onDecrement)}
      <output
        aria-live="polite"
        aria-label={`${label} quantity: ${value}`}
        className={cx('min-w-4 text-center text-ink', style.value)}
      >
        {value}
      </output>
      {control('+', 'Increase', value >= max, onIncrement)}
    </div>
  )
}

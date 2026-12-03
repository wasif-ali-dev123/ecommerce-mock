import guaranteeBadge from '@/assets/badges/wyze-satisfaction-guarantee.svg'
import { catalog } from '@/entities/catalog'
import { useBundle } from '@/features/bundle/model/context'
import type { Totals } from '@/features/bundle/model/pricing'
import { formatMoney } from '@/shared/lib/money'

function Totals({ totals }: { totals: Totals }) {
  return (
    <div className="flex flex-col items-end gap-[7px] max-[323px]:items-center tab:flex-row tab:items-end tab:justify-between tab:gap-[clamp(10px,0.9174cqw,13px)]">
      <span className="rounded-finance bg-brand px-2 py-[5px] font-g500 text-xs leading-2 font-medium whitespace-nowrap text-white tab:p-2 tab:text-base tab:leading-[11px]">
        {catalog.financing.label}
      </span>
      <p className="flex items-baseline justify-end gap-1.5 whitespace-nowrap max-[323px]:justify-center tab:gap-[clamp(6px,0.5505cqw,8px)]">
        <s className="font-g500 text-lg leading-5 font-medium tracking-compare text-gray-600 tab:text-[clamp(22px,2.0183cqw,30px)] tab:leading-[clamp(20px,1.8349cqw,27px)]">
          <span className="sr-only">Was </span>
          {formatMoney(totals.compareTotalCents)}
        </s>
        <strong className="font-g700 text-2xl leading-8 font-bold tracking-total text-brand tab:text-[clamp(28px,2.5688cqw,38px)] tab:leading-[clamp(32px,2.9358cqw,43px)]">
          <span className="sr-only">Total </span>
          {formatMoney(totals.totalCents)}
        </strong>
      </p>
    </div>
  )
}

const statusText = 'mt-[5px] text-center font-g500 text-xs leading-copy text-secondary'

export function OrderSummary({ totals, empty }: { totals: Totals; empty: boolean }) {
  const saveStatus = useBundle((s) => s.saveStatus)
  const checkoutRequested = useBundle((s) => s.checkoutRequested)
  const save = useBundle((s) => s.save)
  const checkout = useBundle((s) => s.checkout)

  return (
    <section aria-label="Order summary" className="mt-2.5 tab:mt-0">
      {/* Phone + desktop: badge beside totals */}
      <div className="grid grid-cols-[78px_minmax(0,1fr)] items-start gap-x-2.5 max-[323px]:grid-cols-1 max-[323px]:justify-items-center max-[323px]:gap-y-2.5 tab:hidden">
        <img src={guaranteeBadge} alt="100% Wyze satisfaction guarantee" className="size-[78px]" />
        <div className="pt-2 max-[323px]:w-full max-[323px]:pt-0">
          <Totals totals={totals} />
        </div>
      </div>

      {/* Tablet: badge + returns copy, totals beneath */}
      <div className="hidden tab:block">
        <div className="grid grid-cols-[clamp(131px,12.0183cqw,177px)_minmax(0,1fr)] items-center gap-x-[clamp(25px,2.2936cqw,34px)]">
          <img src={guaranteeBadge} alt="100% Wyze satisfaction guarantee" className="size-[clamp(131px,12.0183cqw,177px)]" />
          <p className="text-[clamp(18px,1.6514cqw,24px)] leading-tight tracking-copy text-ink">
            <strong className="font-g600 font-semibold">30-day hassle-free returns</strong>
            <span className="mt-[clamp(20px,1.8349cqw,27px)] block">
              If you&apos;re not totally in love with the product, we will refund you 100%.
            </span>
          </p>
        </div>
        <div className="mt-[clamp(20px,1.8349cqw,27px)]">
          <Totals totals={totals} />
        </div>
      </div>

      <p className="mt-3.5 text-center font-g600 text-xs leading-none font-semibold tracking-fine text-savings tab:text-sm">
        Congrats! You&apos;re saving {formatMoney(totals.savingsCents)} on your security bundle!
      </p>

      <button
        type="button"
        disabled={empty}
        onClick={checkout}
        className="mt-1 h-12 w-full rounded-checkout bg-brand px-4 font-checkout text-checkout leading-[22px] font-bold text-white transition-colors hover:bg-brand/90 active:bg-brand/80 disabled:cursor-not-allowed disabled:opacity-45 tab:mt-[clamp(6px,0.5505cqw,8px)] tab:h-[clamp(48px,4.4037cqw,65px)] tab:text-[clamp(17px,1.5596cqw,23px)]"
      >
        Checkout
      </button>

      <button
        type="button"
        onClick={save}
        className="relative mx-auto mt-2 block font-g400i text-xs leading-[14px] tracking-save md:leading-[17px] text-label italic underline underline-offset-2 after:absolute after:-inset-x-2 after:-inset-y-[5px] hover:no-underline md:text-sm tab:mt-1.5"
      >
        Save my system for later
      </button>

      <div aria-live="polite">
        {saveStatus === 'saved' && <p className={statusText}>Your system has been saved.</p>}
        {saveStatus === 'failed' && <p className={statusText}>We couldn&apos;t save your system. Please try again.</p>}
        {checkoutRequested && <p className={statusText}>Checkout is a demo — no order has been placed.</p>}
      </div>
    </section>
  )
}

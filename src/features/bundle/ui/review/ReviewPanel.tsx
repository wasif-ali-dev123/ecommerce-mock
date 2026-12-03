import { reviewSections } from '@/entities/catalog'
import { useReview } from '@/features/bundle/model/hooks'
import { OrderSummary } from './OrderSummary'
import { ReviewSection } from './ReviewSection'
import { ShippingRow } from './ShippingRow'

/**
 * Phone: full-width card under the builder.
 * Tablet (Frame 1736): below the builder; two columns from 1000px, stacked under it.
 * Desktop (Frame 1735): fixed 399px column beside the builder.
 */
export function ReviewPanel() {
  const { lines, totals } = useReview()

  return (
    <aside
      aria-label="Bundle review"
      className="mx-auto flex min-h-[846px] w-full max-w-[390px] flex-col gap-[5px] bg-surface pt-[15px] sm:max-w-builder xl:min-h-[855px] xl:max-w-none xl:rounded-panel tab:min-h-[658px]"
    >
      <p className="px-[15px] font-g500 text-2xs leading-none font-medium tracking-eyebrow text-label uppercase md:text-xs tab:hidden">Review</p>

      <div className="mx-auto min-h-[816px] w-full max-w-[390px] px-5 pt-5 pb-[31px] sm:max-w-none md:min-h-[823px] xl:mr-[9px] xl:ml-0 xl:max-w-[390px] tab:mx-auto tab:min-h-[643px] tab:max-w-none">
        <div className="tab:mx-auto tab:grid tab:w-[calc(100%-83px)] tab:grid-cols-1 tab:gap-y-8 tab:[container-type:inline-size] min-[1000px]:tab:grid-cols-[552fr_486fr] min-[1000px]:tab:gap-x-[4.7707%] min-[1000px]:tab:gap-y-0">
          <div>
            <header className="border-b border-gray-400 pb-[9px] tab:pb-[clamp(11px,1.0092cqw,15px)]">
              <h2 className="font-g600 text-xl leading-none font-semibold tracking-copy text-ink tab:text-[clamp(28px,2.5688cqw,38px)]">
                Your security system
              </h2>
              <p className="mt-[5px] font-g500 text-xs leading-4 font-medium text-ink-muted xl:text-sm xl:leading-[18px] tab:leading-[21px] tab:mt-[clamp(5px,0.4587cqw,7px)] tab:text-[clamp(16px,1.4679cqw,22px)]">
                Review your personalized protection system designed to keep what matters most safe.
              </p>
            </header>

            {lines.length === 0 ? (
              <p className="py-8 text-center font-g500 text-sm leading-copy text-ink-muted">
                Your selected products will appear here.
              </p>
            ) : (
              <>
                {reviewSections.map((section) => (
                  <ReviewSection key={section.id} section={section} lines={lines.filter((l) => l.stepId === section.id)} />
                ))}
                <ShippingRow />
              </>
            )}
          </div>

          <OrderSummary totals={totals} empty={lines.length === 0} />
        </div>
      </div>
    </aside>
  )
}

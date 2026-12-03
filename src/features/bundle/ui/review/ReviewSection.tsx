import type { Category } from '@/entities/catalog'
import type { ReviewLine } from '@/features/bundle/model/pricing'
import { cx } from '@/shared/lib/cx'
import { ReviewRow } from './ReviewRow'

export function ReviewSection({ section, lines }: { section: Category; lines: ReviewLine[] }) {
  if (lines.length === 0) return null
  const headingId = `review-${section.id}`

  return (
    <section
      aria-labelledby={headingId}
      className="border-b border-gray-400 pt-[15px] pb-[9px] tab:pt-[clamp(10px,0.9174cqw,13px)] tab:pb-[clamp(7px,0.6422cqw,9px)]"
    >
      <h3
        id={headingId}
        aria-label={section.reviewLabel}
        className="font-g400 text-xs leading-4 tracking-group text-gray-500 uppercase tab:text-[clamp(12px,1.1009cqw,16px)] tab:leading-[clamp(16px,1.4679cqw,22px)]"
      >
        {section.id === 'plan' ? (
          <>
            {/* Phone + tablet frames say "Home monitoring plan"; desktop says "Plan". */}
            <span className="xl:hidden">Home monitoring plan</span>
            <span className="hidden xl:inline">Plan</span>
          </>
        ) : (
          section.reviewLabel
        )}
      </h3>
      {/* Figma: rows 12px apart, 8px between the two sensor rows. */}
      <ul className={cx('mt-2 flex flex-col tab:mt-[clamp(4px,0.367cqw,5px)] tab:block', section.id === 'sensors' ? 'gap-2' : 'gap-3')}>
        {lines.map((line) => (
          <ReviewRow key={line.key} line={line} />
        ))}
      </ul>
    </section>
  )
}

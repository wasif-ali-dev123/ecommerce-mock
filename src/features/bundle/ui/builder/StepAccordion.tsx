import type { ReactNode } from 'react'
import type { Category } from '@/entities/catalog'
import { assetUrl } from '@/entities/catalog'
import { cx } from '@/shared/lib/cx'

interface StepAccordionProps {
  step: Category
  totalSteps: number
  open: boolean
  selectedCount: number
  onToggle: () => void
  next?: { label: string; onClick: () => void }
  children: ReactNode
}

/** Figma heights of each collapsed step and of its header bar, per frame. */
const collapsedHeight: Record<Category['stepNumber'], string> = {
  1: 'min-h-[75px] md:min-h-[82px] tab:min-h-[88px]',
  2: 'min-h-[85px] md:min-h-[82px] tab:min-h-[88px]',
  3: 'min-h-[80px] md:min-h-[81px] tab:min-h-[87px]',
  4: 'min-h-[80px] md:min-h-[81px] tab:min-h-[87px]',
}
const barHeight: Record<Category['stepNumber'], string> = {
  1: 'min-h-[45px] md:min-h-[52px]',
  2: 'min-h-[65px] tab:min-h-[71px]',
  3: 'min-h-[60px] md:min-h-[64px] tab:min-h-[70px]',
  4: 'min-h-[60px] md:min-h-[64px] tab:min-h-[70px]',
}

const ease = 'duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'

export function StepAccordion({ step, totalSteps, open, selectedCount, onToggle, next, children }: StepAccordionProps) {
  const headerId = `step-${step.id}-header`
  const panelId = `step-${step.id}-panel`
  const first = step.stepNumber === 1

  return (
    <section
      aria-labelledby={headerId}
      className={cx(
        'flex flex-col transition-[min-height,background-color,padding-top]',
        ease,
        open && first ? 'md:min-h-[695px] tab:min-h-[502.1px]' : collapsedHeight[step.stepNumber],
        open ? 'bg-surface pt-[15px] md:rounded-panel' : first ? 'pt-[15px] md:pt-0' : 'pt-[5px] md:pt-0',
      )}
    >
      <h2>
        <button
          id={headerId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="group flex w-full flex-col text-left"
        >
          <span
            className={cx(
              'px-[15px] font-g500 text-2xs leading-none font-medium tracking-eyebrow text-label uppercase md:text-xs',
              // Frame 1735 sets only step 1's eyebrow at 12px; steps 2–4 stay 10px.
              !first && 'xl:text-2xs',
            )}
          >
            Step {step.stepNumber} of {totalSteps}
          </span>
          <span
            className={cx(
              'mt-[5px] flex w-full items-center gap-2.5 border-gray-500 px-[15px] transition-colors group-hover:bg-white/45 group-active:bg-white/70',
              open ? 'border-t' : 'border-y',
              barHeight[step.stepNumber],
            )}
          >
            <img src={assetUrl(step.iconAsset)} alt="" className="size-5 shrink-0 object-contain md:size-[26px] tab:size-[30px]" />
            <span className="min-w-0 font-g600 text-lg leading-none font-semibold text-obsidian md:text-xl tab:text-3xl">
              {step.title}
            </span>
            <span className="ml-auto flex shrink-0 items-center gap-2.5">
              <span className={cx('font-g500 text-sm leading-4 font-medium text-brand', !open && 'md:hidden')}>
                {selectedCount} selected
              </span>
              <span
                aria-hidden="true"
                className={cx(
                  'h-1.5 w-2.5 bg-brand transition-transform duration-200 [clip-path:polygon(50%_0,100%_100%,0_100%)]',
                  !open && 'rotate-180',
                )}
              />
            </span>
          </span>
        </button>
      </h2>

      <div
        id={panelId}
        role="region"
        aria-labelledby={headerId}
        inert={!open}
        className={cx(
          'grid min-h-0 flex-1 transition-[grid-template-rows,opacity]',
          ease,
          open ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className={cx('flex h-full flex-col', !next && 'pb-[19px]')}>
            {children}
            {next && (
              <div className="mt-auto flex min-h-[72px] justify-center pt-3.5 pb-[19px]">
                <button
                  type="button"
                  onClick={next.onClick}
                  className={cx(
                    'h-[39px] max-w-[calc(100%-30px)] rounded-next border border-brand px-6 py-[5px] font-g600 text-lg leading-6 font-semibold whitespace-nowrap text-brand transition-colors hover:bg-brand hover:text-white active:bg-brand/90',
                    // Figma: the first step's button is a fixed 242px; later ones grow with the label.
                    first ? 'w-[242px]' : 'min-w-[242px]',
                  )}
                >
                  Next: {next.label}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

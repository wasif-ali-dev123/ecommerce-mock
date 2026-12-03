import { BundleProvider } from '@/features/bundle/model/BundleProvider'
import { Builder } from '@/features/bundle/ui/builder/Builder'
import { ReviewPanel } from '@/features/bundle/ui/review/ReviewPanel'

/**
 * Page shell.
 *  phone:   heading, builder, review stacked (390px column)
 *  tablet:  builder full width, review below; side margins grow to Figma's 107px by 1200px
 *  desktop: builder + 399px review column, 29px gutter, 1196px max content
 */
export function App() {
  return (
    <BundleProvider>
      <main className="min-h-dvh bg-white pt-[31px] sm:px-6 sm:pt-[49.32px] xl:pb-[49.64px] tab:px-0">
        <h1 className="mx-auto w-[348px] max-w-[calc(100%-42px)] text-center font-g700 text-hero leading-tight font-bold tracking-fine text-ink sm:sr-only">
          Let&apos;s get started!
        </h1>

        <div className="mx-auto mt-5 w-full max-w-shell sm:mt-0 tab:max-w-none">
          <div className="grid w-full grid-cols-1 xl:mx-auto xl:max-w-desktop xl:grid-cols-[minmax(0,1fr)_clamp(390px,calc(3.75vw+345px),399px)] xl:items-start xl:gap-x-[clamp(24px,calc(2.0833vw-1px),29px)] tab:mx-auto tab:w-[calc(100%-clamp(32px,calc(32px+(100vw-768px)*0.4224),214px))] tab:gap-y-[33.58px]">
            <Builder />
            <ReviewPanel />
          </div>
        </div>
      </main>
    </BundleProvider>
  )
}

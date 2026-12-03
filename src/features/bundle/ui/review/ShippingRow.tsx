import { assetUrl, catalog } from '@/entities/catalog'
import { LinePrice } from './LinePrice'

export function ShippingRow() {
  const { shipping } = catalog
  return (
    <section
      aria-label={shipping.label}
      className="grid min-h-14 grid-cols-[41px_minmax(0,1fr)_auto] items-center gap-x-2.5 tab:min-h-[clamp(55px,5.0459cqw,74px)] tab:grid-cols-[clamp(41px,3.7615cqw,55px)_minmax(0,1fr)_auto] tab:gap-x-[clamp(10px,0.9174cqw,13px)]"
    >
      <span className="flex size-[41px] items-center justify-center self-end rounded-[5px] bg-white tab:size-[clamp(41px,3.7615cqw,55px)]">
        <img src={assetUrl(shipping.iconAsset)} alt="" className="size-[29px] tab:size-[clamp(29px,2.6606cqw,39px)]" />
      </span>
      <span className="flex h-[41px] items-center self-end font-g500 text-xs leading-4 font-medium tracking-row text-obsidian md:text-sm tab:h-[clamp(41px,3.7615cqw,55px)] tab:text-[clamp(18px,1.6514cqw,24px)] tab:leading-[clamp(16px,1.4679cqw,22px)]">
        {shipping.label}
      </span>
      <LinePrice cents={shipping.actualCents} compareCents={shipping.referenceCents} />
    </section>
  )
}
